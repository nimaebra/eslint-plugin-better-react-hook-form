import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const MUTATING_METHODS = new Set([
  "push",
  "pop",
  "shift",
  "unshift",
  "splice",
  "sort",
  "reverse",
  "fill",
  "copyWithin",
]);

function isBindingReassigned(variable: TSESLint.Scope.Variable): boolean {
  if (variable.defs.length > 1) return true;
  return variable.references.some((ref) => ref.isWrite() && !ref.init);
}

/**
 * Resolve lexical origin for a `useFieldArray().fields` reference without
 * rejecting variables whose *elements/properties* are mutated in place
 * (e.g., `fields[0] = ...`, `fields.length = 0`, `delete fields[0]`).
 */
function resolveFieldsBinding(
  code: TSESLint.SourceCode,
  input: TSESTree.Node,
  seen = new Set<TSESLint.Scope.Variable>(),
): ast.Origin | null {
  const node = ast.unwrap(input);
  if (node.type === "Identifier") {
    const variable = ast.variableAt(code, node, node.name);
    if (!variable || seen.has(variable) || isBindingReassigned(variable)) {
      return null;
    }
    const def = variable.defs[0];
    if (def?.type === "Variable" && def.node.init) {
      const base = resolveFieldsBinding(
        code,
        def.node.init,
        new Set(seen).add(variable),
      );
      const path = ast.bindingPath(def.node.id, node.name);
      if (!base || !path) return null;
      return { ...base, path: [...base.path, ...path] };
    }
    return ast.origin(code, node, seen);
  }
  if (node.type === "MemberExpression") {
    const base = resolveFieldsBinding(code, node.object, seen);
    const name = ast.propertyName(node.property, node.computed);
    if (!base || name === null) return null;
    return base.name === "*" && !base.call
      ? { ...base, name }
      : { ...base, path: [...base.path, name] };
  }
  if (node.type === "CallExpression") {
    const callee = ast.origin(code, node.callee, seen);
    if (callee && !callee.call && callee.path.length === 0) {
      return { ...callee, call: node };
    }
  }
  return null;
}

export default createRule<[], "avoidDirectFieldsMutation">({
  name: "no-direct-fields-mutation",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow mutating the fields array returned by useFieldArray() in place.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidDirectFieldsMutation:
        "Avoid mutating useFieldArray().fields in place via {{operation}}. Use field array methods (append, remove, swap, move, update, replace) or copy the array first.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function isFieldsRef(node: TSESTree.Node): boolean {
      return ast.isHook(
        resolveFieldsBinding(code, node),
        ["useFieldArray"],
        ["fields"],
      );
    }

    function targetsFields(node: TSESTree.Node): boolean {
      let current = ast.unwrap(node);
      while (current.type === "MemberExpression") {
        if (isFieldsRef(current.object)) return true;
        current = ast.unwrap(current.object);
      }
      return false;
    }

    return {
      CallExpression(node) {
        const callee = ast.unwrap(node.callee);
        if (callee.type !== "MemberExpression") return;
        const method = ast.propertyName(callee.property, callee.computed);
        if (!method || !MUTATING_METHODS.has(method)) return;
        if (!isFieldsRef(callee.object)) return;
        context.report({
          node,
          messageId: "avoidDirectFieldsMutation",
          data: { operation: `.${method}()` },
        });
      },
      AssignmentExpression(node) {
        if (!targetsFields(node.left)) return;
        context.report({
          node,
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "assignment" },
        });
      },
      UpdateExpression(node) {
        if (!targetsFields(node.argument)) return;
        context.report({
          node,
          messageId: "avoidDirectFieldsMutation",
          data: { operation: `'${node.operator}'` },
        });
      },
      UnaryExpression(node) {
        if (node.operator !== "delete" || !targetsFields(node.argument)) return;
        context.report({
          node,
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "delete" },
        });
      },
    };
  },
});
