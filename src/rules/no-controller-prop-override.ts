import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const OVERRIDDEN_PROPS = new Set([
  "name",
  "value",
  "onChange",
  "onBlur",
  "ref",
]);

function referencesFieldProp(
  code: TSESLint.SourceCode,
  node: TSESTree.Node | undefined,
  spreadCall: TSESTree.CallExpression | TSESTree.JSXOpeningElement | undefined,
  propName: string,
): boolean {
  if (!node || !spreadCall) return false;
  const seen = new Set<TSESTree.Node>();
  function visit(current: TSESTree.Node): boolean {
    if (seen.has(current)) return false;
    seen.add(current);
    if (current.type === "MemberExpression") {
      const binding = ast.origin(code, current.object);
      if (
        ast.isHook(binding, ["useController", "Controller"], ["field"]) &&
        binding.call === spreadCall &&
        ast.propertyName(current.property, current.computed) === propName
      ) {
        return true;
      }
    }
    for (const [key, value] of Object.entries(current)) {
      if (key === "parent" || !value) continue;
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item && typeof item === "object" && "type" in item) {
            if (visit(item as TSESTree.Node)) return true;
          }
        }
      } else if (typeof value === "object" && "type" in value) {
        if (visit(value as TSESTree.Node)) return true;
      }
    }
    return false;
  }
  return visit(node);
}

export default createRule<[], "propOverridesField" | "fieldOverridesProp">({
  name: "no-controller-prop-override",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow passing name, value, onChange, onBlur, or ref alongside Controller/useController {...field} spreads on the same JSX element.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      propOverridesField:
        "The '{{prop}}' prop overrides the '{{prop}}' returned by Controller/useController field. Destructure and compose field.{{prop}} instead.",
      fieldOverridesProp:
        "The Controller/useController field spread overrides the earlier '{{prop}}' prop. Destructure and compose field.{{prop}} instead.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      JSXOpeningElement(node) {
        const fieldSpreads: {
          index: number;
          spreadCall:
            TSESTree.CallExpression | TSESTree.JSXOpeningElement | undefined;
        }[] = [];

        node.attributes.forEach((attr, index) => {
          if (attr.type !== "JSXSpreadAttribute") return;
          const binding = ast.origin(code, attr.argument);
          if (ast.isHook(binding, ["useController", "Controller"], ["field"])) {
            fieldSpreads.push({ index, spreadCall: binding.call });
          }
        });

        if (fieldSpreads.length === 0) return;

        node.attributes.forEach((attr, attrIndex) => {
          if (
            attr.type !== "JSXAttribute" ||
            attr.name.type !== "JSXIdentifier" ||
            !OVERRIDDEN_PROPS.has(attr.name.name)
          ) {
            return;
          }
          const prop = attr.name.name;
          const propValue =
            attr.value?.type === "JSXExpressionContainer" &&
            attr.value.expression.type !== "JSXEmptyExpression"
              ? attr.value.expression
              : undefined;

          for (const spread of fieldSpreads) {
            if (attrIndex > spread.index) {
              if (
                prop !== "name" &&
                referencesFieldProp(code, propValue, spread.spreadCall, prop)
              ) {
                continue;
              }
              context.report({
                node: attr,
                messageId: "propOverridesField",
                data: { prop },
              });
              return;
            }
            context.report({
              node: attr,
              messageId: "fieldOverridesProp",
              data: { prop },
            });
            return;
          }
        });
      },
    };
  },
});
