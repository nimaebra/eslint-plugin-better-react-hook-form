import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "useNameProp">({
  name: "no-deprecated-watch-component-names-prop",
  meta: {
    type: "problem",
    fixable: "code",
    docs: {
      description:
        "disallow the deprecated names prop on Watch and require name instead.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      useNameProp:
        "The 'names' prop on <Watch> is deprecated in React Hook Form v7 and removed in v8. Use 'name' instead.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      JSXOpeningElement(node) {
        if (!ast.isImport(code, node.name, "react-hook-form", "Watch")) return;
        const namesProp = ast.jsxProperty(code, node, "names");
        if (!namesProp.known || !namesProp.node) return;
        const nameProp = ast.jsxProperty(code, node, "name");
        const isDirectAttr =
          namesProp.node.type === "JSXAttribute" &&
          namesProp.node.parent === node;
        const canFix = isDirectAttr && nameProp.known && !nameProp.node;
        context.report({
          node: isDirectAttr ? namesProp.node : node,
          messageId: "useNameProp",
          fix: canFix
            ? (fixer) =>
                fixer.replaceText(
                  (namesProp.node as TSESTree.JSXAttribute).name,
                  "name",
                )
            : null,
        });
      },
    };
  },
});
