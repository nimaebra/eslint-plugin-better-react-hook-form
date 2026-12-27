import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function nearestFunction(
  node: TSESTree.Node,
):
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression
  | null {
  let current = node.parent;
  while (current) {
    if (
      current.type === "FunctionDeclaration" ||
      current.type === "FunctionExpression" ||
      current.type === "ArrowFunctionExpression"
    ) {
      return current;
    }
    current = current.parent;
  }
  return null;
}

export default createRule<[], "unawaitedTrigger" | "addAwait">({
  name: "no-unawaited-trigger",
  meta: {
    type: "problem",
    hasSuggestions: true,
    docs: {
      description:
        "disallow using the Promise returned by trigger() directly as a boolean condition.",
      recommended: true,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      unawaitedTrigger:
        "trigger() returns a Promise<boolean>, which is always truthy. Await it or handle it with .then() before testing its result.",
      addAwait: "Await the Promise returned by trigger().",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isFormMethod(ast.origin(code, node.callee), "trigger")) return;
        const outer = ast.outerExpression(node);
        const parent = outer.parent;
        if (!parent) return;

        const isConditionTest =
          (parent.type === "IfStatement" ||
            parent.type === "WhileStatement" ||
            parent.type === "DoWhileStatement" ||
            parent.type === "ForStatement" ||
            parent.type === "ConditionalExpression") &&
          parent.test === outer;
        const isNegated =
          parent.type === "UnaryExpression" &&
          parent.operator === "!" &&
          parent.argument === outer;
        const isLogicalLeft =
          parent.type === "LogicalExpression" &&
          (parent.operator === "&&" || parent.operator === "||") &&
          parent.left === outer;

        if (isConditionTest || isNegated || isLogicalLeft) {
          const canAwait =
            outer === node && nearestFunction(node)?.async === true;
          context.report({
            node,
            messageId: "unawaitedTrigger",
            suggest: canAwait
              ? [
                  {
                    messageId: "addAwait",
                    fix(fixer) {
                      return fixer.insertTextBefore(node, "await ");
                    },
                  },
                ]
              : undefined,
          });
        }
      },
    };
  },
});
