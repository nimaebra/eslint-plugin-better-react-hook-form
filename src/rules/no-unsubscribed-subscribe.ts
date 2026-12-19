import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function isDirectEffectCallback(
  code: Parameters<typeof ast.isEffectHook>[0],
  outer: TSESTree.Node,
): boolean {
  const statement = outer.parent;
  if (statement?.type !== "ExpressionStatement") return false;
  const body = statement.parent;
  if (body?.type !== "BlockStatement") return false;
  const fn = body.parent;
  if (fn.type !== "ArrowFunctionExpression" && fn.type !== "FunctionExpression")
    return false;
  const call = ast.outerExpression(fn).parent;
  return (
    call?.type === "CallExpression" &&
    call.arguments[0] === ast.outerExpression(fn) &&
    ast.isEffectHook(code, call.callee)
  );
}

export default createRule<[], "unsubscribedSubscribe">({
  name: "no-unsubscribed-subscribe",
  meta: {
    type: "problem",
    docs: {
      description:
        "require returning or capturing the unsubscribe function from subscribe() inside effects.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      unsubscribedSubscribe:
        "subscribe() returns an unsubscribe function. Return it from the effect cleanup or store it for unsubscribing.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isFormMethod(ast.origin(code, node.callee), "subscribe"))
          return;
        const outer = ast.outerExpression(node);
        if (isDirectEffectCallback(code, outer)) {
          context.report({ node, messageId: "unsubscribedSubscribe" });
        }
      },
    };
  },
});
