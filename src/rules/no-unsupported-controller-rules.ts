import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const UNSUPPORTED_KEYS = [
  "valueAsNumber",
  "valueAsDate",
  "setValueAs",
  "disabled",
] as const;

export default createRule<[], "unsupportedControllerRule">({
  name: "no-unsupported-controller-rules",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow unsupported register transform and disabled options inside Controller rules.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      unsupportedControllerRule:
        "'{{key}}' is not supported inside Controller/useController rules. Handle value conversion in field.onChange or pass disabled as a top-level prop.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function checkRules(rulesProp: ast.StaticProperty) {
      if (!rulesProp.known || !rulesProp.value) return;
      for (const key of UNSUPPORTED_KEYS) {
        const option = ast.objectProperty(code, rulesProp.value, key);
        if (
          option.known &&
          option.value &&
          !ast.isUndefined(code, option.value)
        ) {
          context.report({
            node: option.node ?? option.value,
            messageId: "unsupportedControllerRule",
            data: { key },
          });
        }
      }
    }

    return {
      CallExpression(node) {
        if (
          !ast.isImport(code, node.callee, "react-hook-form", "useController")
        )
          return;
        if (node.arguments[0]?.type === "SpreadElement") return;
        checkRules(ast.objectProperty(code, node.arguments[0], "rules"));
      },
      JSXOpeningElement(node) {
        if (!ast.isImport(code, node.name, "react-hook-form", "Controller"))
          return;
        checkRules(ast.jsxProperty(code, node, "rules"));
      },
    };
  },
});
