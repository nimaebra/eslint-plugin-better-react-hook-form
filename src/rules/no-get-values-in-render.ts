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

export default createRule<[], "avoidGetValuesInRender">({
  name: "no-get-values-in-render",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow calling getValues() during render where it does not subscribe to form updates.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidGetValuesInRender:
        "Avoid calling getValues() during render because it does not subscribe to form updates. Use watch() or useWatch() for reactive render values, or move getValues() into an event handler or effect.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isFormMethod(ast.origin(code, node.callee), "getValues"))
          return;
        const fn = nearestFunction(node);
        if (!fn || !ast.functionReturnsJSX(fn)) return;
        context.report({ node, messageId: "avoidGetValuesInRender" });
      },
    };
  },
});
