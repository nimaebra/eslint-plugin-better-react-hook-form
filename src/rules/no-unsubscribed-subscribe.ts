import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function containsReturnStatement(node: TSESTree.Node): boolean {
  if (node.type === "ReturnStatement") return true;
  if (
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression"
  ) {
    return false;
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent" || !value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      if (
        value.some(
          (item) =>
            item &&
            typeof item === "object" &&
            "type" in item &&
            containsReturnStatement(item as TSESTree.Node),
        )
      ) {
        return true;
      }
    } else if (
      "type" in value &&
      containsReturnStatement(value as TSESTree.Node)
    ) {
      return true;
    }
  }
  return false;
}

function getDirectEffectStatement(
  code: Parameters<typeof ast.isEffectHook>[0],
  outer: TSESTree.Node,
): { statement: TSESTree.ExpressionStatement; canReturn: boolean } | null {
  const statement = outer.parent;
  if (statement?.type !== "ExpressionStatement") return null;
  const body = statement.parent;
  if (body?.type !== "BlockStatement") return null;
  const fn = body.parent;
  if (fn.type !== "ArrowFunctionExpression" && fn.type !== "FunctionExpression")
    return null;
  const call = ast.outerExpression(fn).parent;
  if (
    call?.type !== "CallExpression" ||
    call.arguments[0] !== ast.outerExpression(fn) ||
    !ast.isEffectHook(code, call.callee)
  ) {
    return null;
  }
  const canReturn =
    body.body.at(-1) === statement &&
    !body.body.some((stmt) => containsReturnStatement(stmt));
  return { statement, canReturn };
}

export default createRule<[], "unsubscribedSubscribe" | "returnUnsubscribe">({
  name: "no-unsubscribed-subscribe",
  meta: {
    type: "problem",
    hasSuggestions: true,
    docs: {
      description:
        "require returning or capturing the unsubscribe function from subscribe() inside effects.",
      recommended: true,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      unsubscribedSubscribe:
        "subscribe() returns an unsubscribe function. Return it from the effect cleanup or store it for unsubscribing.",
      returnUnsubscribe: "Return the unsubscribe function from the effect.",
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
        const match = getDirectEffectStatement(code, outer);
        if (match) {
          context.report({
            node,
            messageId: "unsubscribedSubscribe",
            suggest: match.canReturn
              ? [
                  {
                    messageId: "returnUnsubscribe",
                    fix(fixer) {
                      return fixer.insertTextBefore(match.statement, "return ");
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
