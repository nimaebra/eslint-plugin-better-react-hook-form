import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";
import { getReactHookFormVersion } from "../utils/settings.js";

export default createRule<[], "provideNonEmptyValue">({
  name: "no-empty-usefieldarray-action",
  meta: {
    type: "problem",
    docs: {
      description: "require non-empty row values for useFieldArray actions.",
      recommended: true,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      provideNonEmptyValue:
        "{{action}}() from useFieldArray() requires a non-empty value argument.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;
    const isV8 = getReactHookFormVersion(context.settings) === "8";

    function empty(
      node: TSESTree.Node,
      seen = new Set<TSESTree.Node>(),
    ): boolean {
      const value = ast.valueExpression(code, node);
      if (seen.has(value)) return false;
      const nextSeen = new Set(seen).add(value);
      if (value.type === "ObjectExpression") {
        if (value.properties.length === 0) return true;
        return value.properties.every(
          (prop) =>
            prop.type === "SpreadElement" &&
            ast.valueExpression(code, prop.argument).type ===
              "ObjectExpression" &&
            empty(prop.argument, nextSeen),
        );
      }
      if (value.type === "ArrayExpression") {
        return value.elements.some(
          (item) => item === null || empty(item, nextSeen),
        );
      }
      if (isV8) return false;
      return (
        ast.isUndefined(code, value) ||
        (value.type === "Literal" && value.value === null)
      );
    }
    return {
      CallExpression(node) {
        const binding = ast.origin(code, node.callee);
        if (
          !binding ||
          binding.path.length !== 1 ||
          !["append", "prepend", "insert", "update", "replace"].includes(
            binding.path[0],
          ) ||
          !ast.isHook({ ...binding, path: [] }, ["useFieldArray"])
        )
          return;
        const action = binding.path[0];
        const index = action === "insert" || action === "update" ? 1 : 0;
        // A spread before the payload makes argument positions unknowable.
        if (
          node.arguments
            .slice(0, index + 1)
            .some((arg) => arg.type === "SpreadElement")
        )
          return;
        const payload = node.arguments[index];
        if (!payload || empty(payload))
          context.report({
            node,
            messageId: "provideNonEmptyValue",
            data: { action },
          });
      },
    };
  },
});
