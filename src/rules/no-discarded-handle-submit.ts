import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function isReturnedFromNativeFormOnSubmit(
  code: Parameters<typeof ast.jsxProperty>[0],
  outer: TSESTree.Node,
): boolean {
  const parent = outer.parent;
  let fn:
    TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression | null =
    null;

  if (parent?.type === "ArrowFunctionExpression" && parent.body === outer) {
    fn = parent;
  } else if (
    parent?.type === "ReturnStatement" &&
    parent.argument === outer &&
    parent.parent.type === "BlockStatement"
  ) {
    const enclosing = parent.parent.parent;
    if (
      enclosing.type === "ArrowFunctionExpression" ||
      enclosing.type === "FunctionExpression"
    ) {
      fn = enclosing;
    }
  }

  if (!fn) return false;
  const container = ast.outerExpression(fn).parent;
  if (container?.type !== "JSXExpressionContainer") return false;
  const attr = container.parent;
  if (attr.type !== "JSXAttribute" || attr.name.name !== "onSubmit")
    return false;
  const opening = attr.parent;
  if (
    opening.type !== "JSXOpeningElement" ||
    opening.name.type !== "JSXIdentifier" ||
    opening.name.name !== "form"
  )
    return false;
  const effective = ast.jsxProperty(code, opening, "onSubmit");
  return (
    effective.known && !!effective.value && ast.unwrap(effective.value) === fn
  );
}

export default createRule<[], "discardedHandleSubmit">({
  name: "no-discarded-handle-submit",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow discarding the handler returned by handleSubmit().",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      discardedHandleSubmit:
        "handleSubmit() returns an event handler that must be invoked or passed directly (for example, onSubmit={handleSubmit(save)}).",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isFormMethod(ast.origin(code, node.callee), "handleSubmit"))
          return;
        const outer = ast.outerExpression(node);
        if (
          outer.parent?.type === "ExpressionStatement" ||
          isReturnedFromNativeFormOnSubmit(code, outer)
        ) {
          context.report({ node, messageId: "discardedHandleSubmit" });
        }
      },
    };
  },
});
