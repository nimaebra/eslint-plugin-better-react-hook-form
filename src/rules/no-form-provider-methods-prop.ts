import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "avoidMethodsProp" | "convertToSpread">({
  name: "no-form-provider-methods-prop",
  meta: {
    type: "problem",
    hasSuggestions: true,
    docs: {
      description:
        "disallow passing a whole useForm() or useFormContext() object as a named prop on FormProvider.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidMethodsProp:
        "FormProvider expects form methods to be spread ({...methods}), not passed as the '{{prop}}' prop.",
      convertToSpread: "Spread form methods onto FormProvider.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      JSXOpeningElement(node) {
        if (!ast.isImport(code, node.name, "react-hook-form", "FormProvider"))
          return;
        for (const attr of node.attributes) {
          if (
            attr.type !== "JSXAttribute" ||
            attr.name.type !== "JSXIdentifier" ||
            attr.value?.type !== "JSXExpressionContainer" ||
            attr.value.expression.type === "JSXEmptyExpression"
          ) {
            continue;
          }
          const expr = attr.value.expression;
          const binding = ast.origin(code, expr);
          if (!ast.isHook(binding, ["useForm", "useFormContext"])) continue;
          const exprText = code.getText(expr);
          context.report({
            node: attr,
            messageId: "avoidMethodsProp",
            data: { prop: attr.name.name },
            suggest: [
              {
                messageId: "convertToSpread",
                fix(fixer) {
                  return fixer.replaceText(attr, `{...${exprText}}`);
                },
              },
            ],
          });
        }
      },
    };
  },
});
