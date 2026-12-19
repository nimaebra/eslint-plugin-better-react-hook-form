import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const VALIDATION_KEYS = [
  "required",
  "min",
  "max",
  "minLength",
  "maxLength",
  "pattern",
  "validate",
] as const;

function isDefinedOption(
  code: Parameters<typeof ast.isUndefined>[0],
  prop: ast.StaticProperty,
): boolean {
  if (!prop.known || !prop.value || ast.isUndefined(code, prop.value))
    return false;
  const value = ast.valueExpression(code, prop.value);
  return !(
    value.type === "Literal" &&
    (value.value === null || value.value === false)
  );
}

function hasActiveResolver(
  code: Parameters<typeof ast.objectProperty>[0],
  formCall: TSESTree.CallExpression | TSESTree.JSXOpeningElement | undefined,
): boolean {
  if (formCall?.type !== "CallExpression") return false;
  const callee = ast.origin(code, formCall.callee);
  if (
    callee?.source !== "react-hook-form" ||
    callee.call ||
    callee.path.length !== 0 ||
    (callee.name !== "useForm" && callee.name !== "createFormControl")
  )
    return false;
  const options = formCall.arguments[0];
  if (!options || options.type === "SpreadElement") return false;
  const resolver = ast.objectProperty(code, options, "resolver");
  if (!isDefinedOption(code, resolver)) return false;
  const progressive = ast.objectProperty(code, options, "progressive");
  if (!progressive.known) return false;
  if (progressive.value && !ast.isUndefined(code, progressive.value)) {
    const val = ast.valueExpression(code, progressive.value);
    if (val.type !== "Literal" || val.value !== false) return false;
  }
  return true;
}

export default createRule<[], "avoidRegisterRulesWithResolver">({
  name: "no-register-rules-with-resolver",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow field-level validation rules when a resolver is active on the same form.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidRegisterRulesWithResolver:
        "Validation rule '{{key}}' is bypassed when a form-level resolver is configured without progressive: true.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function reportValidationKeys(optionsNode: TSESTree.Node | undefined) {
      if (!optionsNode) return;
      for (const key of VALIDATION_KEYS) {
        const prop = ast.objectProperty(code, optionsNode, key);
        if (isDefinedOption(code, prop)) {
          context.report({
            node: prop.node ?? prop.value!,
            messageId: "avoidRegisterRulesWithResolver",
            data: { key },
          });
        }
      }
    }

    return {
      CallExpression(node) {
        const reg = ast.origin(code, node.callee);
        if (ast.isFormMethod(reg, "register")) {
          if (
            node.arguments
              .slice(0, 2)
              .some((arg) => arg.type === "SpreadElement")
          )
            return;
          if (hasActiveResolver(code, reg.call)) {
            reportValidationKeys(node.arguments[1]);
          }
          return;
        }
        if (
          ast.isImport(code, node.callee, "react-hook-form", "useController")
        ) {
          if (node.arguments[0]?.type === "SpreadElement") return;
          const controlProp = ast.objectProperty(
            code,
            node.arguments[0],
            "control",
          );
          if (!controlProp.known || !controlProp.value) return;
          const controlOrigin = ast.origin(code, controlProp.value);
          if (
            !ast.isFormMethod(controlOrigin, "control") ||
            !hasActiveResolver(code, controlOrigin.call)
          )
            return;
          const rulesProp = ast.objectProperty(
            code,
            node.arguments[0],
            "rules",
          );
          if (rulesProp.known) reportValidationKeys(rulesProp.value);
        }
      },
      JSXOpeningElement(node) {
        if (!ast.isImport(code, node.name, "react-hook-form", "Controller"))
          return;
        const controlProp = ast.jsxProperty(code, node, "control");
        if (!controlProp.known || !controlProp.value) return;
        const controlOrigin = ast.origin(code, controlProp.value);
        if (
          !ast.isFormMethod(controlOrigin, "control") ||
          !hasActiveResolver(code, controlOrigin.call)
        )
          return;
        const rulesProp = ast.jsxProperty(code, node, "rules");
        if (rulesProp.known) reportValidationKeys(rulesProp.value);
      },
    };
  },
});
