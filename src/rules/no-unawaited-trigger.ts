import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "unawaitedTrigger">({
  name: "no-unawaited-trigger",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow using the Promise returned by trigger() directly as a boolean condition.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      unawaitedTrigger:
        "trigger() returns a Promise<boolean>, which is always truthy. Await it or handle it with .then() before testing its result.",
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
          context.report({ node, messageId: "unawaitedTrigger" });
        }
      },
    };
  },
});
