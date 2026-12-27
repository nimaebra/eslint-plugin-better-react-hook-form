import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "avoidBareUseWatch">({
  name: "no-bare-use-watch",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow unscoped useWatch() calls that subscribe the component to all form changes.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidBareUseWatch:
        "Unscoped useWatch() subscribes this component to every field change. Pass a specific 'name' option to narrow re-renders.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isImport(code, node.callee, "react-hook-form", "useWatch"))
          return;
        const arg0 = node.arguments[0];
        if (!arg0) {
          context.report({ node, messageId: "avoidBareUseWatch" });
          return;
        }
        if (arg0.type === "SpreadElement") return;
        if (ast.isUndefined(code, arg0)) {
          context.report({ node, messageId: "avoidBareUseWatch" });
          return;
        }
        const nameProp = ast.objectProperty(code, arg0, "name");
        if (!nameProp.known) return;
        if (!nameProp.value || ast.isUndefined(code, nameProp.value)) {
          context.report({ node, messageId: "avoidBareUseWatch" });
        }
      },
    };
  },
});
