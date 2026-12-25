import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const OVERRIDDEN_PROPS = new Set(["name", "onChange", "onBlur", "ref"]);

function isRegisterSpread(
  code: TSESLint.SourceCode,
  attr: TSESTree.JSXSpreadAttribute,
): boolean {
  const value = ast.valueExpression(code, attr.argument);
  return (
    value.type === "CallExpression" &&
    ast.isFormMethod(ast.origin(code, value.callee), "register")
  );
}

function referencesAliasProp(
  code: TSESLint.SourceCode,
  node: TSESTree.Node | undefined,
  aliasVar: TSESLint.Scope.Variable,
  propName: string,
): boolean {
  if (!node) return false;
  const seen = new Set<TSESTree.Node>();
  function visit(current: TSESTree.Node): boolean {
    if (seen.has(current)) return false;
    seen.add(current);
    if (current.type === "MemberExpression") {
      const object = ast.unwrap(current.object);
      if (
        object.type === "Identifier" &&
        ast.variableAt(code, object, object.name) === aliasVar &&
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

export default createRule<
  [],
  "propOverridesRegister" | "registerOverridesProp"
>({
  name: "no-register-prop-override",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow passing name, onChange, onBlur, or ref alongside {...register()} on the same JSX element.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      propOverridesRegister:
        "The '{{prop}}' prop overrides the '{{prop}}' returned by register(). Destructure and compose the register() handler or ref instead.",
      registerOverridesProp:
        "The register() spread overrides the earlier '{{prop}}' prop. Destructure and compose the register() handler or ref instead.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      JSXOpeningElement(node) {
        const registerSpreads: {
          index: number;
          attr: TSESTree.JSXSpreadAttribute;
          aliasVar: TSESLint.Scope.Variable | null;
        }[] = [];

        node.attributes.forEach((attr, index) => {
          if (
            attr.type === "JSXSpreadAttribute" &&
            isRegisterSpread(code, attr)
          ) {
            const unwrappedArg = ast.unwrap(attr.argument);
            const aliasVar =
              unwrappedArg.type === "Identifier"
                ? ast.variableAt(code, unwrappedArg, unwrappedArg.name)
                : null;
            registerSpreads.push({
              index,
              attr,
              aliasVar:
                aliasVar && ast.isStable(code, aliasVar) ? aliasVar : null,
            });
          }
        });

        if (registerSpreads.length === 0) return;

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

          for (const spread of registerSpreads) {
            if (attrIndex > spread.index) {
              if (
                prop !== "name" &&
                spread.aliasVar &&
                referencesAliasProp(code, propValue, spread.aliasVar, prop)
              ) {
                continue;
              }
              context.report({
                node: attr,
                messageId: "propOverridesRegister",
                data: { prop },
              });
              return;
            }
            context.report({
              node: attr,
              messageId: "registerOverridesProp",
              data: { prop },
            });
            return;
          }
        });
      },
    };
  },
});
