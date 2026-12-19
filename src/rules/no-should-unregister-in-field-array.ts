import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

type FunctionNode =
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression;

interface FieldArrayInfo {
  name: string;
  controlKey: TSESTree.Node | null;
}

interface ControllerInfo {
  reportNode: TSESTree.Node;
  nameNode: TSESTree.Node | undefined;
  controlNode: TSESTree.Node | undefined;
  controlKnown: boolean;
  insideFieldArrayMap: boolean;
}

const CALLBACK_METHODS = new Set(["map", "flatMap"]);

function isInsideFieldArrayMap(
  code: Parameters<typeof ast.resolveFieldsOrigin>[0],
  node: TSESTree.Node,
): boolean {
  let current: TSESTree.Node | undefined = node.parent;
  while (current) {
    if (
      current.type === "ArrowFunctionExpression" ||
      current.type === "FunctionExpression"
    ) {
      const call = current.parent;
      if (call?.type === "CallExpression" && call.arguments[0] === current) {
        const callee = ast.unwrap(call.callee);
        if (callee.type === "MemberExpression") {
          const method = ast.propertyName(callee.property, callee.computed);
          if (
            method &&
            CALLBACK_METHODS.has(method) &&
            ast.isHook(
              ast.resolveFieldsOrigin(code, callee.object),
              ["useFieldArray"],
              ["fields"],
            )
          )
            return true;
        }
      }
    }
    current = current.parent;
  }
  return false;
}

function isTrueOption(
  code: Parameters<typeof ast.isUndefined>[0],
  prop: ast.StaticProperty,
): boolean {
  if (!prop.known) return false;
  if (prop.node && prop.value === undefined) return true;
  if (!prop.value) return false;
  const value = ast.valueExpression(code, prop.value);
  return value.type === "Literal" && value.value === true;
}

function matchesArrayName(
  code: Parameters<typeof ast.staticString>[0],
  nameNode: TSESTree.Node | undefined,
  arrayName: string,
): boolean {
  if (!nameNode) return false;
  const exact = ast.staticString(code, nameNode);
  if (exact !== null)
    return exact === arrayName || exact.startsWith(`${arrayName}.`);
  const value = ast.valueExpression(code, nameNode);
  if (value.type === "TemplateLiteral" && value.quasis.length > 0) {
    const prefix = value.quasis[0].value.cooked ?? value.quasis[0].value.raw;
    return prefix.startsWith(`${arrayName}.`);
  }
  return false;
}

export default createRule<[], "avoidShouldUnregisterInFieldArray">({
  name: "no-should-unregister-in-field-array",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow shouldUnregister: true on Controller/useController within a useFieldArray.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidShouldUnregisterInFieldArray:
        "Avoid shouldUnregister on Controller/useController used with useFieldArray(). Reordering or remounting rows can unregister their values.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;
    const stack: Array<{
      node: FunctionNode;
      arrays: FieldArrayInfo[];
      controllers: ControllerInfo[];
    }> = [];

    function controlKeyFor(
      prop: ast.StaticProperty,
      scopeNode: TSESTree.Node,
    ): TSESTree.Node | null | undefined {
      if (!prop.known) return undefined;
      if (!prop.value || ast.isUndefined(code, prop.value)) return scopeNode;
      const binding = ast.origin(code, prop.value);
      return ast.isFormMethod(binding, "control") ? binding.call! : undefined;
    }

    function enterFn(node: FunctionNode) {
      stack.push({ node, arrays: [], controllers: [] });
    }

    function exitFn() {
      const frame = stack.pop();
      if (!frame) return;
      for (const ctrl of frame.controllers) {
        if (ctrl.insideFieldArrayMap) {
          context.report({
            node: ctrl.reportNode,
            messageId: "avoidShouldUnregisterInFieldArray",
          });
          continue;
        }
        if (!ctrl.controlKnown) continue;
        const ctrlControlKey =
          !ctrl.controlNode || ast.isUndefined(code, ctrl.controlNode)
            ? frame.node
            : (() => {
                const binding = ast.origin(code, ctrl.controlNode);
                return ast.isFormMethod(binding, "control")
                  ? binding.call!
                  : undefined;
              })();
        if (ctrlControlKey === undefined) continue;
        const matched = frame.arrays.some(
          (arr) =>
            arr.controlKey === ctrlControlKey &&
            matchesArrayName(code, ctrl.nameNode, arr.name),
        );
        if (matched) {
          context.report({
            node: ctrl.reportNode,
            messageId: "avoidShouldUnregisterInFieldArray",
          });
        }
      }
    }

    return {
      FunctionDeclaration: enterFn,
      "FunctionDeclaration:exit": exitFn,
      FunctionExpression: enterFn,
      "FunctionExpression:exit": exitFn,
      ArrowFunctionExpression: enterFn,
      "ArrowFunctionExpression:exit": exitFn,
      CallExpression(node) {
        const top = stack.at(-1);
        if (
          ast.isImport(code, node.callee, "react-hook-form", "useFieldArray")
        ) {
          if (!top || node.arguments[0]?.type === "SpreadElement") return;
          const options = node.arguments[0];
          const name = ast.staticString(
            code,
            ast.objectProperty(code, options, "name").value,
          );
          const controlKey = controlKeyFor(
            ast.objectProperty(code, options, "control"),
            top.node,
          );
          if (name !== null && controlKey !== undefined) {
            top.arrays.push({ name, controlKey });
          }
          return;
        }

        if (
          ast.isImport(code, node.callee, "react-hook-form", "useController")
        ) {
          if (node.arguments[0]?.type === "SpreadElement") return;
          const options = node.arguments[0];
          const shouldUnreg = ast.objectProperty(
            code,
            options,
            "shouldUnregister",
          );
          if (!isTrueOption(code, shouldUnreg)) return;
          const insideFieldArrayMap = isInsideFieldArrayMap(code, node);
          if (!top) {
            if (insideFieldArrayMap) {
              context.report({
                node: shouldUnreg.node ?? node,
                messageId: "avoidShouldUnregisterInFieldArray",
              });
            }
            return;
          }
          const nameProp = ast.objectProperty(code, options, "name");
          const ctrlProp = ast.objectProperty(code, options, "control");
          top.controllers.push({
            reportNode: shouldUnreg.node ?? node,
            nameNode: nameProp.known ? nameProp.value : undefined,
            controlNode: ctrlProp.value,
            controlKnown: ctrlProp.known,
            insideFieldArrayMap,
          });
        }
      },
      JSXOpeningElement(node) {
        if (!ast.isImport(code, node.name, "react-hook-form", "Controller"))
          return;
        const shouldUnreg = ast.jsxProperty(code, node, "shouldUnregister");
        if (!isTrueOption(code, shouldUnreg)) return;
        const insideFieldArrayMap = isInsideFieldArrayMap(code, node);
        const top = stack.at(-1);
        if (!top) {
          if (insideFieldArrayMap) {
            context.report({
              node: shouldUnreg.node ?? node,
              messageId: "avoidShouldUnregisterInFieldArray",
            });
          }
          return;
        }
        const nameProp = ast.jsxProperty(code, node, "name");
        const ctrlProp = ast.jsxProperty(code, node, "control");
        top.controllers.push({
          reportNode: shouldUnreg.node ?? node,
          nameNode: nameProp.known ? nameProp.value : undefined,
          controlNode: ctrlProp.value,
          controlKnown: ctrlProp.known,
          insideFieldArrayMap,
        });
      },
    };
  },
});
