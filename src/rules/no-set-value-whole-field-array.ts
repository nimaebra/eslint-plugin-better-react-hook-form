import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

type ScopeNode =
  | TSESTree.Program
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression;

interface FieldArrayEntry {
  name: string;
  controlKey: TSESTree.Node;
}

interface ScopeFrame {
  node: ScopeNode;
  arrays: FieldArrayEntry[];
}

interface SetValueEntry {
  node: TSESTree.CallExpression;
  name: string;
  formCall: TSESTree.Node | undefined;
  isContext: boolean;
  enclosingFrames: ScopeFrame[];
  contextFrameNode: ScopeNode | undefined;
}

function enclosingFunctionNode(
  node: TSESTree.Node | undefined,
): ScopeNode | undefined {
  let current = node?.parent;
  while (current) {
    if (
      current.type === "FunctionDeclaration" ||
      current.type === "FunctionExpression" ||
      current.type === "ArrowFunctionExpression" ||
      current.type === "Program"
    ) {
      return current;
    }
    current = current.parent;
  }
  return undefined;
}

export default createRule<[], "preferReplaceForFieldArray">({
  name: "no-set-value-whole-field-array",
  meta: {
    type: "suggestion",
    docs: {
      description:
        "disallow calling setValue() on a whole field array managed by useFieldArray() and prefer replace().",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      preferReplaceForFieldArray:
        "Avoid calling setValue('{{name}}', ...) on a field array managed by useFieldArray(). Use replace() from useFieldArray() instead.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;
    const stack: ScopeFrame[] = [];
    const calls: SetValueEntry[] = [];

    function enterScope(node: ScopeNode) {
      stack.push({ node, arrays: [] });
    }

    function exitScope() {
      stack.pop();
    }

    return {
      Program: enterScope,
      "Program:exit"() {
        for (const call of calls) {
          const matched = call.enclosingFrames.some((frame) =>
            frame.arrays.some(
              (arr) =>
                arr.name === call.name &&
                ((call.formCall !== undefined &&
                  arr.controlKey === call.formCall) ||
                  (call.isContext &&
                    call.contextFrameNode !== undefined &&
                    arr.controlKey === call.contextFrameNode)),
            ),
          );
          if (matched) {
            context.report({
              node: call.node,
              messageId: "preferReplaceForFieldArray",
              data: { name: call.name },
            });
          }
        }
        exitScope();
      },
      FunctionDeclaration: enterScope,
      "FunctionDeclaration:exit": exitScope,
      FunctionExpression: enterScope,
      "FunctionExpression:exit": exitScope,
      ArrowFunctionExpression: enterScope,
      "ArrowFunctionExpression:exit": exitScope,
      CallExpression(node) {
        const top = stack.at(-1);
        if (!top) return;

        if (
          ast.isImport(code, node.callee, "react-hook-form", "useFieldArray")
        ) {
          if (node.arguments[0]?.type === "SpreadElement") return;
          const options = node.arguments[0];
          const name = ast.staticString(
            code,
            ast.objectProperty(code, options, "name").value,
          );
          if (name === null) return;
          const controlProp = ast.objectProperty(code, options, "control");
          if (!controlProp.known) return;
          let controlKey: TSESTree.Node | undefined;
          if (!controlProp.value || ast.isUndefined(code, controlProp.value)) {
            controlKey = top.node;
          } else {
            const binding = ast.origin(code, controlProp.value);
            if (ast.isFormMethod(binding, "control")) {
              controlKey = binding.call;
            }
          }
          if (controlKey) {
            top.arrays.push({ name, controlKey });
          }
          return;
        }

        const binding = ast.origin(code, node.callee);
        if (!ast.isFormMethod(binding, "setValue")) return;
        const firstArg = node.arguments[0];
        if (!firstArg || firstArg.type === "SpreadElement") return;
        const name = ast.staticString(code, firstArg);
        if (name === null) return;
        const isContext = binding.name === "useFormContext";
        calls.push({
          node,
          name,
          formCall: binding.call,
          isContext,
          enclosingFrames: [...stack],
          contextFrameNode: isContext
            ? enclosingFunctionNode(binding.call)
            : undefined,
        });
      },
    };
  },
});
