import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const VALID_DOT_PATH =
  /^[A-Za-z_$][\w$]*(?:\.(?:[A-Za-z_$][\w$]*|0|[1-9]\d*))*$/;
const VALID_DYNAMIC_DOT_PATH =
  /^[A-Za-z_$][\w$]*(?:\.(?:[A-Za-z_$][\w$]*|0|[1-9]\d*|\0))*$/;

function convertStatic(path: string): string | null {
  const converted = path
    .replaceAll(/\[(0|[1-9]\d*)\]/g, ".$1")
    .replaceAll(/\[(['"])([A-Za-z_$][\w$]*)\1\]/g, ".$2");
  return VALID_DOT_PATH.test(converted) ? converted : null;
}

function convertDynamicTemplate(
  rawParts: string[],
  expressions: TSESTree.Expression[],
  getText: (node: TSESTree.Node) => string,
): string | null {
  const joined = rawParts
    .join("\0")
    .replaceAll("[\u{0}]", ".\0")
    .replaceAll(/\[(0|[1-9]\d*)\]/g, ".$1")
    .replaceAll(/\[(['"])([A-Za-z_$][\w$]*)\1\]/g, ".$2");
  if (!VALID_DYNAMIC_DOT_PATH.test(joined)) return null;
  const parts = joined.split("\0");
  if (parts.length !== expressions.length + 1) return null;
  let result = "`" + parts[0];
  for (let i = 0; i < expressions.length; i++) {
    result += "${" + getText(expressions[i]) + "}" + parts[i + 1];
  }
  return result + "`";
}

function templateText(node: TSESTree.TemplateLiteral): string {
  return node.quasis
    .map((part) => part.value.cooked ?? part.value.raw)
    .join("\0");
}

export default createRule<[], "avoidBracketSyntax" | "replaceWithDotSyntax">({
  name: "no-register-bracket-syntax",
  meta: {
    type: "problem",
    docs: {
      description: "require dot syntax in register field paths.",
      recommended: true,
      requiresTypeChecking: false,
    },
    fixable: "code",
    hasSuggestions: true,
    schema: [],
    messages: {
      avoidBracketSyntax:
        "Use dot syntax in register paths instead of bracket syntax.",
      replaceWithDotSyntax: "Replace bracket syntax with dot syntax.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        if (!ast.isFormMethod(ast.origin(code, node.callee), "register"))
          return;
        const arg = node.arguments[0];
        if (!arg || arg.type === "SpreadElement") return;
        const expression = ast.unwrap(arg);

        if (
          expression.type === "Literal" &&
          typeof expression.value === "string"
        ) {
          if (!/\[[^\]]+\]/.test(expression.value)) return;
          const next = convertStatic(expression.value);
          context.report({
            node: expression,
            messageId: "avoidBracketSyntax",
            fix:
              next !== null
                ? (fixer) => {
                    const quote = code.getText(expression)[0];
                    const replacement =
                      quote === "'" ? "'" + next + "'" : JSON.stringify(next);
                    return fixer.replaceText(expression, replacement);
                  }
                : undefined,
          });
          return;
        }

        if (expression.type === "TemplateLiteral") {
          const text = templateText(expression);
          if (!/\[[^\]]+\]/.test(text)) return;
          if (expression.expressions.length === 0) {
            const next = convertStatic(text);
            context.report({
              node: expression,
              messageId: "avoidBracketSyntax",
              fix:
                next !== null
                  ? (fixer) => fixer.replaceText(expression, "`" + next + "`")
                  : undefined,
            });
            return;
          }
          const suggested = convertDynamicTemplate(
            expression.quasis.map((part) => part.value.raw),
            expression.expressions,
            (expr) => code.getText(expr),
          );
          context.report({
            node: expression,
            messageId: "avoidBracketSyntax",
            suggest:
              suggested !== null
                ? [
                    {
                      messageId: "replaceWithDotSyntax",
                      fix: (fixer) => fixer.replaceText(expression, suggested),
                    },
                  ]
                : undefined,
          });
          return;
        }

        // Report immutable local path aliases without rewriting their declaration.
        const resolved = ast.valueExpression(code, expression);
        const aliasText =
          resolved.type === "Literal" && typeof resolved.value === "string"
            ? resolved.value
            : resolved.type === "TemplateLiteral"
              ? templateText(resolved)
              : null;
        if (aliasText !== null && /\[[^\]]+\]/.test(aliasText)) {
          context.report({
            node: expression,
            messageId: "avoidBracketSyntax",
          });
        }
      },
    };
  },
});
