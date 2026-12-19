import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function isEnclosingFunctionScope(
  scope: TSESLint.Scope.Scope,
  fnScope: TSESLint.Scope.Scope,
): boolean {
  let current: TSESLint.Scope.Scope | null = scope;
  while (current) {
    if (current === fnScope) return true;
    current = current.upper;
  }
  return false;
}

function referencesLocalBinding(
  code: TSESLint.SourceCode,
  root: TSESTree.Node,
  fnScope: TSESLint.Scope.Scope,
): boolean {
  let found = false;
  function walk(node: TSESTree.Node) {
    if (found) return;
    if (node.type === "Identifier") {
      const parent = node.parent;
      if (
        (parent?.type === "MemberExpression" &&
          !parent.computed &&
          parent.property === node) ||
        (parent?.type === "Property" && !parent.computed && parent.key === node)
      )
        return;
      const variable = ast.variableAt(code, node, node.name);
      if (variable && isEnclosingFunctionScope(variable.scope, fnScope)) {
        found = true;
      }
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === "parent" || !value || typeof value !== "object") continue;
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item && typeof item === "object" && "type" in item) {
            walk(item as TSESTree.Node);
          }
        }
      } else if ("type" in value) {
        walk(value as TSESTree.Node);
      }
    }
  }
  walk(root);
  return found;
}

function enclosingFunctionScope(
  code: TSESLint.SourceCode,
  node: TSESTree.Node,
): TSESLint.Scope.Scope | null {
  let scope: TSESLint.Scope.Scope | null = code.getScope(node);
  while (scope) {
    if (scope.type === "function") return scope;
    scope = scope.upper;
  }
  return null;
}

function isResolverFactoryCall(node: TSESTree.CallExpression): boolean {
  const callee = ast.unwrap(node.callee);
  const name =
    callee.type === "Identifier"
      ? callee.name
      : callee.type === "MemberExpression"
        ? ast.propertyName(callee.property, callee.computed)
        : null;
  return !!name && name.endsWith("Resolver");
}

export default createRule<[], "avoidInlineResolverSchema">({
  name: "no-inline-resolver-schema",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow constructing static validation schemas inline inside useForm({ resolver }).",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidInlineResolverSchema:
        "This schema does not reference local component state or props. Hoist it outside the component or memoize it with useMemo() to avoid recreating it on every render.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isImport(code, node.callee, "react-hook-form", "useForm"))
          return;
        const fnScope = enclosingFunctionScope(code, node);
        if (!fnScope) return;
        const options = node.arguments[0];
        if (!options || options.type === "SpreadElement") return;
        const resolverProp = ast.objectProperty(code, options, "resolver");
        if (!resolverProp.known || !resolverProp.value) return;
        const resolverCall = ast.unwrap(resolverProp.value);
        if (
          resolverCall.type !== "CallExpression" ||
          !isResolverFactoryCall(resolverCall)
        )
          return;
        const firstArg = resolverCall.arguments[0];
        if (!firstArg || firstArg.type === "SpreadElement") return;
        const schemaArg = ast.unwrap(firstArg);
        if (schemaArg.type !== "CallExpression") return;
        if (referencesLocalBinding(code, schemaArg, fnScope)) return;
        context.report({
          node: schemaArg,
          messageId: "avoidInlineResolverSchema",
        });
      },
    };
  },
});
