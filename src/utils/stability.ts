import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import {
  bindingPath,
  outerExpression,
  propertyName,
  unwrap,
  variableAt,
  type SourceCode,
} from "./ast.js";

const mutators = {
  Object: new Set([
    "assign",
    "defineProperty",
    "defineProperties",
    "setPrototypeOf",
  ]),
  Reflect: new Set([
    "set",
    "defineProperty",
    "deleteProperty",
    "setPrototypeOf",
  ]),
};

function isMutationTarget(code: SourceCode, node: TSESTree.Node): boolean {
  const call = node.parent;
  if (call?.type !== "CallExpression" || call.arguments[0] !== node)
    return false;
  const callee = unwrap(call.callee);
  if (callee.type !== "MemberExpression") return false;
  const object = unwrap(callee.object);
  const method = propertyName(callee.property, callee.computed);
  return (
    object.type === "Identifier" &&
    (object.name === "Object" || object.name === "Reflect") &&
    method !== null &&
    mutators[object.name].has(method) &&
    !variableAt(code, object, object.name)?.defs.length
  );
}

function isWritten(code: SourceCode, node: TSESTree.Node): boolean {
  let current = node;
  for (;;) {
    current = outerExpression(current);
    const parent = current.parent;
    if (
      (parent?.type === "MemberExpression" && parent.object === current) ||
      (parent?.type === "AssignmentPattern" && parent.left === current) ||
      (parent?.type === "RestElement" && parent.argument === current) ||
      parent?.type === "ArrayPattern" ||
      parent?.type === "ObjectPattern"
    ) {
      current = parent;
      continue;
    }
    if (
      parent?.type === "Property" &&
      parent.value === current &&
      parent.parent.type === "ObjectPattern"
    ) {
      current = parent.parent;
      continue;
    }
    return (
      isMutationTarget(code, current) ||
      ((parent?.type === "AssignmentExpression" ||
        parent?.type === "ForInStatement" ||
        parent?.type === "ForOfStatement") &&
        parent.left === current) ||
      (parent?.type === "UpdateExpression" && parent.argument === current) ||
      (parent?.type === "UnaryExpression" &&
        parent.operator === "delete" &&
        parent.argument === current)
    );
  }
}

export function isStable(
  code: SourceCode,
  variable: TSESLint.Scope.Variable,
  seen = new Set<TSESLint.Scope.Variable>(),
): boolean {
  if (variable.defs.length > 1) return false;
  if (seen.has(variable)) return true;
  const nextSeen = new Set(seen).add(variable);
  return !variable.references.some((ref) => {
    if ((ref.isWrite() && !ref.init) || isWritten(code, ref.identifier))
      return true;
    let reference = outerExpression(ref.identifier);
    while (
      reference.parent?.type === "MemberExpression" &&
      reference.parent.object === reference
    )
      reference = outerExpression(reference.parent);
    const parent = reference.parent;
    if (parent?.type === "VariableDeclarator" && parent.init === reference) {
      return code
        .getDeclaredVariables(parent)
        .some(
          (alias) =>
            bindingPath(parent.id, alias.name) !== null &&
            !isStable(code, alias, nextSeen),
        );
    }
    return false;
  });
}
