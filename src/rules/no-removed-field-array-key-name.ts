import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "removedKeyName" | "removeKeyName">({
  name: "no-removed-field-array-key-name",
  meta: {
    type: "problem",
    hasSuggestions: true,
    docs: {
      description:
        "disallow the removed keyName option in useFieldArray() for React Hook Form v8.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      removedKeyName:
        "The 'keyName' option was removed in React Hook Form v8. Use the generated 'field.key' identifier instead.",
      removeKeyName: "Remove the deprecated 'keyName' option.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (
          !ast.isImport(code, node.callee, "react-hook-form", "useFieldArray")
        )
          return;
        const arg = node.arguments[0];
        if (!arg || arg.type === "SpreadElement") return;
        const keyNameProp = ast.objectProperty(code, arg, "keyName");
        if (!keyNameProp.known || !keyNameProp.node) return;
        const propNode = keyNameProp.node;
        const inArg =
          propNode.range[0] >= arg.range[0] &&
          propNode.range[1] <= arg.range[1];
        const canRemove =
          inArg &&
          propNode.type === "Property" &&
          propNode.parent.type === "ObjectExpression" &&
          ast.unwrap(arg) === propNode.parent;
        context.report({
          node: inArg ? propNode : arg,
          messageId: "removedKeyName",
          suggest: canRemove
            ? [
                {
                  messageId: "removeKeyName",
                  fix(fixer) {
                    const nextToken = code.getTokenAfter(propNode);
                    const prevToken = code.getTokenBefore(propNode);
                    if (nextToken?.value === ",") {
                      return fixer.removeRange([
                        propNode.range[0],
                        nextToken.range[1],
                      ]);
                    }
                    if (prevToken?.value === ",") {
                      return fixer.removeRange([
                        prevToken.range[0],
                        propNode.range[1],
                      ]);
                    }
                    return fixer.remove(propNode);
                  },
                },
              ]
            : undefined,
        });
      },
    };
  },
});
