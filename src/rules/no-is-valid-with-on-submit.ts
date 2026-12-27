import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

function isOnSubmitFormCall(
  code: Parameters<typeof ast.objectProperty>[0],
  formCall: TSESTree.CallExpression,
): boolean {
  const options = formCall.arguments[0];
  if (options?.type === "SpreadElement") return false;
  const modeProp = ast.objectProperty(code, options, "mode");
  if (!modeProp.known) return false;
  if (!modeProp.value || ast.isUndefined(code, modeProp.value)) return true;
  return ast.staticString(code, modeProp.value) === "onSubmit";
}

function resolveLocalFormCallForState(
  code: Parameters<typeof ast.origin>[0],
  node: TSESTree.Node,
): TSESTree.CallExpression | null {
  const binding = ast.origin(code, node);
  if (
    ast.isHook(binding, ["useFormState"]) &&
    binding.call?.type === "CallExpression"
  ) {
    const options = binding.call.arguments[0];
    if (options?.type === "SpreadElement") return null;
    const controlProp = ast.objectProperty(code, options, "control");
    if (!controlProp.known || !controlProp.value) return null;
    const controlOrigin = ast.origin(code, controlProp.value);
    if (
      ast.isHook(
        controlOrigin,
        ["useForm", "createFormControl"],
        ["control"],
      ) ||
      ast.isHook(
        controlOrigin,
        ["createFormControl"],
        ["formControl", "control"],
      )
    ) {
      return controlOrigin.call?.type === "CallExpression"
        ? controlOrigin.call
        : null;
    }
    return null;
  }
  const stateOrigin = ast.origin(code, node);
  if (
    ast.isHook(stateOrigin, ["useForm", "createFormControl"], ["formState"]) ||
    ast.isHook(stateOrigin, ["createFormControl"], ["formControl", "formState"])
  ) {
    return stateOrigin.call?.type === "CallExpression"
      ? stateOrigin.call
      : null;
  }
  return null;
}

export default createRule<[], "avoidIsValidWithOnSubmit">({
  name: "no-is-valid-with-on-submit",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow reading formState.isValid with useForm() or createFormControl() in 'onSubmit' validation mode.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidIsValidWithOnSubmit:
        "formState.isValid does not update reactively in 'onSubmit' validation mode. Set useForm({ mode: 'onChange' | 'onBlur' | 'onTouched' | 'all' }) or avoid relying on isValid.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function reportIfOnSubmit(
      formCall: TSESTree.CallExpression | null,
      node: TSESTree.Node,
    ) {
      if (formCall && isOnSubmitFormCall(code, formCall)) {
        context.report({ node, messageId: "avoidIsValidWithOnSubmit" });
      }
    }

    function checkPattern(
      pattern: TSESTree.Node,
      path: string[],
      formCall: TSESTree.CallExpression,
      isDirectFormState: boolean,
    ) {
      if (pattern.type === "AssignmentPattern") {
        checkPattern(pattern.left, path, formCall, isDirectFormState);
        return;
      }
      if (pattern.type !== "ObjectPattern") return;
      for (const prop of pattern.properties) {
        if (prop.type !== "Property") continue;
        const name = ast.propertyName(prop.key, prop.computed);
        if (!name) continue;
        if (
          name === "isValid" &&
          (isDirectFormState
            ? path.length === 0
            : path.length === 1 && path[0] === "formState")
        ) {
          reportIfOnSubmit(formCall, prop.key);
        } else {
          checkPattern(
            prop.value,
            [...path, name],
            formCall,
            isDirectFormState,
          );
        }
      }
    }

    return {
      VariableDeclarator(node) {
        if (!node.init) return;
        const directFormCall = resolveLocalFormCallForState(code, node.init);
        if (directFormCall) {
          checkPattern(node.id, [], directFormCall, true);
          return;
        }
        const binding = ast.origin(code, node.init);
        if (
          (ast.isHook(binding, ["useForm", "createFormControl"]) ||
            ast.isHook(binding, ["createFormControl"], ["formControl"])) &&
          binding.call?.type === "CallExpression"
        ) {
          checkPattern(node.id, [], binding.call, false);
        }
      },
      MemberExpression(node) {
        if (ast.propertyName(node.property, node.computed) !== "isValid")
          return;
        reportIfOnSubmit(
          resolveLocalFormCallForState(code, node.object),
          node.property,
        );
      },
    };
  },
});
