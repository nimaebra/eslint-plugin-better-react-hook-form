import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "avoidDoubleRegister" | "duplicateRegister">({
  name: "no-double-register",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow register() and Controller field props on the same element.",
      recommended: true,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidDoubleRegister:
        "Do not combine register() with useController() or Controller field props on the same element.",
      duplicateRegister:
        "Do not spread multiple register() calls on the same element.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      JSXOpeningElement(node) {
        const spreads = node.attributes.filter(
          (attr): attr is TSESTree.JSXSpreadAttribute =>
            attr.type === "JSXSpreadAttribute",
        );
        const field = spreads.some((attr) =>
          ast.isHook(
            ast.origin(code, attr.argument),
            ["useController", "Controller"],
            ["field"],
          ),
        );
        const registerSpreads = spreads.filter((attr) => {
          const value = ast.valueExpression(code, attr.argument);
          return (
            value.type === "CallExpression" &&
            ast.isFormMethod(ast.origin(code, value.callee), "register")
          );
        });
        if (field) {
          for (const register of registerSpreads) {
            context.report({
              node: register.argument,
              messageId: "avoidDoubleRegister",
            });
          }
          return;
        }
        for (const register of registerSpreads.slice(1)) {
          context.report({
            node: register.argument,
            messageId: "duplicateRegister",
          });
        }
      },
    };
  },
});
