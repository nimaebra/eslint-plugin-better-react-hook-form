import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function findResetCalls(
  code: Parameters<typeof ast.origin>[0],
  node: TSESTree.Node,
  formCall: TSESTree.Node,
  results: TSESTree.CallExpression[],
) {
  if (
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression" ||
    node.type === "ClassDeclaration" ||
    node.type === "ClassExpression"
  )
    return;
  if (node.type === "CallExpression") {
    const target = ast.origin(code, node.callee);
    if (ast.isFormMethod(target, "reset") && target.call === formCall) {
      results.push(node);
    }
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent" || !value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item && typeof item === "object" && "type" in item) {
          findResetCalls(code, item as TSESTree.Node, formCall, results);
        }
      }
    } else if ("type" in value) {
      findResetCalls(code, value as TSESTree.Node, formCall, results);
    }
  }
}

export default createRule<[], "avoidResetInSubmitHandler">({
  name: "no-reset-in-submit-handler",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow calling reset() directly inside handleSubmit()'s onValid callback.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidResetInSubmitHandler:
        "Avoid calling reset() inside the handleSubmit() submit callback. Reset in a useEffect when formState.isSubmitSuccessful becomes true (or use resetDefaultValues() on RHF >= 7.77.0).",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;
    const reported = new Set<TSESTree.CallExpression>();

    return {
      CallExpression(node) {
        const handleSubmitOrigin = ast.origin(code, node.callee);
        if (!ast.isFormMethod(handleSubmitOrigin, "handleSubmit")) return;
        const firstArg = node.arguments[0];
        if (!firstArg || firstArg.type === "SpreadElement") return;
        const onValid = ast.valueExpression(code, firstArg);
        if (
          onValid.type !== "ArrowFunctionExpression" &&
          onValid.type !== "FunctionExpression" &&
          onValid.type !== "FunctionDeclaration"
        )
          return;
        const resetCalls: TSESTree.CallExpression[] = [];
        findResetCalls(
          code,
          onValid.body,
          handleSubmitOrigin.call!,
          resetCalls,
        );
        for (const call of resetCalls) {
          if (reported.has(call)) continue;
          reported.add(call);
          context.report({
            node: call,
            messageId: "avoidResetInSubmitHandler",
          });
        }
      },
    };
  },
});
