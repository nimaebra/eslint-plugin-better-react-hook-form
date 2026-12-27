import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";

const LEGACY_DEVTOOLS_SOURCE = "@hookform/devtools";
const CORE_DEVTOOLS_SOURCE = "react-hook-form/devtools";

export default createRule<[], "useCoreDevtools" | "replaceWithCoreDevtools">({
  name: "no-deprecated-devtools-import",
  meta: {
    type: "suggestion",
    hasSuggestions: true,
    docs: {
      description:
        "disallow importing from the legacy @hookform/devtools package in favor of react-hook-form/devtools.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      useCoreDevtools:
        "Import DevTool from 'react-hook-form/devtools' instead of the legacy '@hookform/devtools' package.",
      replaceWithCoreDevtools:
        "Replace '@hookform/devtools' with 'react-hook-form/devtools'.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function checkSource(source: TSESTree.StringLiteral | null | undefined) {
      if (source?.value !== LEGACY_DEVTOOLS_SOURCE) return;
      const quote = code.getText(source).startsWith("'") ? "'" : '"';
      context.report({
        node: source,
        messageId: "useCoreDevtools",
        suggest: [
          {
            messageId: "replaceWithCoreDevtools",
            fix(fixer) {
              return fixer.replaceText(
                source,
                `${quote}${CORE_DEVTOOLS_SOURCE}${quote}`,
              );
            },
          },
        ],
      });
    }

    return {
      ImportDeclaration(node) {
        checkSource(node.source);
      },
      ExportNamedDeclaration(node) {
        checkSource(node.source);
      },
      ExportAllDeclaration(node) {
        checkSource(node.source);
      },
    };
  },
});
