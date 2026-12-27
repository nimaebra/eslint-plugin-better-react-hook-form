import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const FORM_MUTATORS = new Set([
  "reset",
  "resetField",
  "resetDefaultValues",
  "setValue",
  "setValues",
  "setError",
  "clearErrors",
]);

const FIELD_ARRAY_MUTATORS = new Set([
  "append",
  "prepend",
  "insert",
  "remove",
  "swap",
  "move",
  "update",
  "replace",
]);

export default createRule<[], "noMutationDuringRender">({
  name: "no-form-mutation-during-render",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow calling form or field-array mutators directly during component render.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      noMutationDuringRender:
        "Do not call '{{method}}()' directly during render. Move form mutations into an event handler or useEffect().",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      BlockStatement(node) {
        const fn = node.parent;
        if (
          fn.type !== "FunctionDeclaration" &&
          fn.type !== "FunctionExpression" &&
          fn.type !== "ArrowFunctionExpression"
        )
          return;
        if (!ast.functionReturnsJSX(fn)) return;

        for (const stmt of node.body) {
          if (stmt.type !== "ExpressionStatement") continue;
          const expr = ast.unwrap(stmt.expression);
          if (expr.type !== "CallExpression") continue;
          const binding = ast.origin(code, expr.callee);
          if (!binding?.call) continue;

          const methodName = binding.path.at(-1);
          if (
            methodName &&
            FORM_MUTATORS.has(methodName) &&
            ast.isFormMethod(binding, methodName)
          ) {
            context.report({
              node: expr,
              messageId: "noMutationDuringRender",
              data: { method: methodName },
            });
            continue;
          }
          if (
            binding.path.length === 1 &&
            FIELD_ARRAY_MUTATORS.has(binding.path[0]) &&
            ast.isHook({ ...binding, path: [] }, ["useFieldArray"])
          ) {
            context.report({
              node: expr,
              messageId: "noMutationDuringRender",
              data: { method: binding.path[0] },
            });
          }
        }
      },
    };
  },
});
