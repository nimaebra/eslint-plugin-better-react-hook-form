import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "avoidBareWatch">({
  name: "no-bare-watch",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow unscoped watch() calls that subscribe the component to all form changes.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidBareWatch:
        "Unscoped watch() subscribes this component to every field change. Pass specific field names or use useWatch() to narrow re-renders.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isFormMethod(ast.origin(code, node.callee), "watch")) return;
        const first = node.arguments[0];
        if (first?.type === "SpreadElement") return;
        if (!first || ast.isUndefined(code, first)) {
          context.report({ node, messageId: "avoidBareWatch" });
        }
      },
    };
  },
});
