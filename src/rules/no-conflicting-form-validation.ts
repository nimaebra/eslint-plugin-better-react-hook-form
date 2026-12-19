import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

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

export default createRule<[], "conflictingFormValidation">({
  name: "no-conflicting-form-validation",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow combining resolver and form-level validate in useForm() or createFormControl().",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      conflictingFormValidation:
        "Do not pass both resolver and form-level validate to useForm(). When resolver is configured, React Hook Form bypasses form-level validate.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        const callee = ast.origin(code, node.callee);
        if (
          callee?.source !== "react-hook-form" ||
          callee.call ||
          callee.path.length !== 0 ||
          (callee.name !== "useForm" && callee.name !== "createFormControl")
        )
          return;
        const options = node.arguments[0];
        if (!options || options.type === "SpreadElement") return;
        const resolver = ast.objectProperty(code, options, "resolver");
        const validate = ast.objectProperty(code, options, "validate");
        if (
          isDefinedOption(code, resolver) &&
          isDefinedOption(code, validate)
        ) {
          context.report({
            node: (validate.node ?? options) as TSESTree.Node,
            messageId: "conflictingFormValidation",
          });
        }
      },
    };
  },
});
