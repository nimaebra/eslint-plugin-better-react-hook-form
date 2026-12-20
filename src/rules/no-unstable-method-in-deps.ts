import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

// In React Hook Form v8, updateMethodsReference() rebinds these methods on state changes.
const UNSTABLE_V8_METHODS = new Set([
  "register",
  "watch",
  "getValues",
  "getErrors",
  "getFieldState",
]);

export default createRule<[], "avoidUnstableMethod">({
  name: "no-unstable-method-in-deps",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow unstable React Hook Form v8 methods in React hook dependency arrays.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidUnstableMethod:
        "Avoid using '{{method}}' from react-hook-form in {{hook}} dependencies. In React Hook Form v8, '{{method}}' gets a new reference on state changes.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    return {
      CallExpression(node) {
        const hook = ast.origin(code, node.callee);
        const depsIndex =
          hook?.source === "react" && !hook.call && !hook.path.length
            ? hook.name === "useImperativeHandle"
              ? 2
              : [
                    "useEffect",
                    "useLayoutEffect",
                    "useInsertionEffect",
                    "useMemo",
                    "useCallback",
                  ].includes(hook.name)
                ? 1
                : -1
            : -1;
        if (depsIndex === -1) return;
        if (
          node.arguments
            .slice(0, depsIndex)
            .some((arg) => arg.type === "SpreadElement")
        )
          return;
        const deps = node.arguments[depsIndex];
        if (deps?.type !== "ArrayExpression") return;
        for (const item of deps.elements) {
          const element = item ? ast.unwrap(item) : null;
          if (!element) continue;
          const binding = ast.origin(code, element);
          if (
            binding &&
            binding.path.length === 1 &&
            UNSTABLE_V8_METHODS.has(binding.path[0]) &&
            ast.isHook({ ...binding, path: [] }, ["useForm", "useFormContext"])
          ) {
            context.report({
              node: element,
              messageId: "avoidUnstableMethod",
              data: { method: binding.path[0], hook: hook!.name },
            });
          }
        }
      },
    };
  },
});
