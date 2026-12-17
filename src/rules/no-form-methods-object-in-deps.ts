import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

export default createRule<[], "avoidWholeMethodsObject">({
  name: "no-form-methods-object-in-deps",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow whole form method objects in React hook dependency arrays.",
      recommended: true,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidWholeMethodsObject:
        "Avoid using the entire react-hook-form methods object '{{name}}' in {{hook}} dependencies. Depend on the specific method you use instead.",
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
          if (
            element?.type === "Identifier" &&
            ast.isHook(ast.origin(code, element), ["useForm", "useFormContext"])
          ) {
            context.report({
              node: element,
              messageId: "avoidWholeMethodsObject",
              data: { name: element.name, hook: hook!.name },
            });
          }
        }
      },
    };
  },
});
