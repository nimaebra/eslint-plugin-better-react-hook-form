import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";
import { getReactHookFormVersion } from "../utils/settings.js";

const CALLBACK_METHODS = new Set(["map", "flatMap"]);

export default createRule<[], "useFieldIdKey" | "useGeneratedKey">({
  name: "usefieldarray-require-field-id-key",
  meta: {
    type: "problem",
    hasSuggestions: true,
    docs: {
      description:
        "require the generated field-array identifier as each row's key.",
      recommended: true,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      useFieldIdKey:
        "Use the generated {{item}}.{{key}} as the key for rows rendered from useFieldArray().fields.map().",
      useGeneratedKey: "Use {{item}}.{{key}} as the key prop.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function roots(
      node: TSESTree.Node,
    ): (TSESTree.JSXElement | TSESTree.JSXFragment)[] {
      node = ast.unwrap(node);
      if (node.type === "JSXElement" || node.type === "JSXFragment")
        return [node];
      if (node.type === "ConditionalExpression")
        return [...roots(node.consequent), ...roots(node.alternate)];
      if (node.type === "LogicalExpression") {
        if (node.operator === "&&") return roots(node.right);
        return [...roots(node.left), ...roots(node.right)];
      }
      return [];
    }

    function returns(
      node: TSESTree.Node,
    ): (TSESTree.JSXElement | TSESTree.JSXFragment)[] {
      if (node.type === "ReturnStatement")
        return node.argument ? roots(node.argument) : [];
      if (node.type === "BlockStatement") return node.body.flatMap(returns);
      if (node.type === "IfStatement")
        return [
          ...returns(node.consequent),
          ...(node.alternate ? returns(node.alternate) : []),
        ];
      if (node.type === "SwitchStatement")
        return node.cases.flatMap((c) => c.consequent.flatMap(returns));
      if (node.type === "TryStatement")
        return [
          ...returns(node.block),
          ...(node.handler ? returns(node.handler.body) : []),
          ...(node.finalizer ? returns(node.finalizer) : []),
        ];
      return [];
    }

    return {
      CallExpression(node) {
        const member = ast.unwrap(node.callee);
        if (member.type !== "MemberExpression") return;
        const method = ast.propertyName(member.property, member.computed);
        if (!method || !CALLBACK_METHODS.has(method)) return;
        const fields = ast.resolveFieldsOrigin(code, member.object);
        if (
          !ast.isHook(fields, ["useFieldArray"], ["fields"]) ||
          fields.call?.type !== "CallExpression"
        )
          return;
        const isV8 = getReactHookFormVersion(context.settings) === "8";
        let key = isV8 ? "key" : "id";
        if (!isV8) {
          const keyOption = ast.objectProperty(
            code,
            fields.call.arguments[0],
            "keyName",
          );
          if (!keyOption.known) return;
          if (keyOption.value && !ast.isUndefined(code, keyOption.value)) {
            const value = ast.valueExpression(code, keyOption.value);
            if (value.type !== "Literal" || typeof value.value !== "string")
              return;
            key = value.value;
          }
        }
        const callback = node.arguments[0];
        if (
          !callback ||
          (callback.type !== "ArrowFunctionExpression" &&
            callback.type !== "FunctionExpression") ||
          !callback.params[0]
        )
          return;
        const param = callback.params[0];
        const indexParam = callback.params[1];
        const item = param.type === "Identifier" ? param.name : "field";
        const elements =
          callback.body.type === "BlockStatement"
            ? returns(callback.body)
            : roots(callback.body);

        function keyPath(
          input: TSESTree.Node,
          seen = new Set<TSESTree.Node>(),
        ): string[] | null {
          const value = ast.valueExpression(code, input);
          if (seen.has(value)) return null;
          const nextSeen = new Set(seen).add(value);
          if (value.type === "MemberExpression") {
            const base = keyPath(value.object, nextSeen);
            const property = ast.propertyName(value.property, value.computed);
            return base && property !== null ? [...base, property] : null;
          }
          if (value.type !== "Identifier") return null;
          const variable = ast.variableAt(code, value, value.name);
          if (!variable || !ast.isStable(code, variable)) return null;
          const def = variable.defs[0];
          if (def?.type === "Parameter" && def.node === callback)
            return ast.bindingPath(param, value.name);
          if (def?.type === "Variable" && def.node.init) {
            const base = keyPath(def.node.init, nextSeen);
            const path = ast.bindingPath(def.node.id, value.name);
            return base && path ? [...base, ...path] : null;
          }
          return null;
        }

        function usesIndex(
          input: TSESTree.Node,
          seen = new Set<TSESTree.Node>(),
        ): boolean {
          if (indexParam?.type !== "Identifier") return false;
          const value = ast.valueExpression(code, input);
          if (seen.has(value)) return false;
          const nextSeen = new Set(seen).add(value);
          if (value.type === "Identifier") {
            const variable = ast.variableAt(code, value, value.name);
            return (
              !!variable &&
              ast.isStable(code, variable) &&
              variable === ast.variableAt(code, indexParam, indexParam.name)
            );
          }
          if (value.type === "TemplateLiteral")
            return value.expressions.some((expr) => usesIndex(expr, nextSeen));
          if (value.type === "BinaryExpression" && value.operator === "+")
            return (
              usesIndex(value.left, nextSeen) ||
              usesIndex(value.right, nextSeen)
            );
          return false;
        }

        function isStaticOrNonKeyExpression(
          input: TSESTree.Node,
          seen = new Set<TSESTree.Node>(),
        ): boolean {
          if (ast.isUndefined(code, input)) return true;
          const path = keyPath(input);
          if (path) return path.length !== 1 || path[0] !== key;
          const value = ast.valueExpression(code, input);
          if (seen.has(value)) return false;
          const nextSeen = new Set(seen).add(value);
          if (value.type === "Literal") return true;
          if (value.type === "TemplateLiteral")
            return value.expressions.every((expr) =>
              isStaticOrNonKeyExpression(expr, nextSeen),
            );
          if (value.type === "BinaryExpression" && value.operator === "+")
            return (
              isStaticOrNonKeyExpression(value.left, nextSeen) &&
              isStaticOrNonKeyExpression(value.right, nextSeen)
            );
          return false;
        }

        function incorrectKey(input: TSESTree.Node): boolean {
          return usesIndex(input) || isStaticOrNonKeyExpression(input);
        }

        for (const element of elements) {
          if (element.type === "JSXFragment") {
            context.report({
              node: element.openingFragment,
              messageId: "useFieldIdKey",
              data: { item, key },
            });
            continue;
          }
          const prop = ast.jsxProperty(code, element.openingElement, "key");
          if (!prop.known || (prop.value && !incorrectKey(prop.value)))
            continue;
          const canSuggest =
            param.type === "Identifier" &&
            (!prop.node ||
              (prop.node.type === "JSXAttribute" &&
                prop.node.parent === element.openingElement));
          context.report({
            node: prop.node ?? element.openingElement,
            messageId: "useFieldIdKey",
            data: { item, key },
            suggest: canSuggest
              ? [
                  {
                    messageId: "useGeneratedKey",
                    data: { item, key },
                    fix(fixer) {
                      if (prop.node) {
                        return fixer.replaceText(
                          prop.node,
                          `key={${item}.${key}}`,
                        );
                      }
                      const anchor =
                        element.openingElement.typeArguments ??
                        element.openingElement.name;
                      return fixer.insertTextAfter(
                        anchor,
                        ` key={${item}.${key}}`,
                      );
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
