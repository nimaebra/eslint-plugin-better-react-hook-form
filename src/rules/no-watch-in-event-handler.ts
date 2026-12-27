import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const EVENT_HANDLER_NAME = /^on[A-Z]/;

type FunctionNode =
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression;

export default createRule<
  [],
  "avoidWatchInEventHandler" | "replaceWithGetValues"
>({
  name: "no-watch-in-event-handler",
  meta: {
    type: "suggestion",
    hasSuggestions: true,
    docs: {
      description:
        "disallow calling watch() to read values inside event handlers, handleSubmit callbacks, or effects.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidWatchInEventHandler:
        "Avoid calling watch() inside {{context}}. Use getValues() (or handleSubmit's data argument) to read values without subscribing to re-renders.",
      replaceWithGetValues: "Replace watch() with getValues().",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function callbackContext(fn: FunctionNode): string | null {
      const outer = ast.outerExpression(fn);
      const parent = outer.parent;
      if (!parent) return null;

      if (
        parent.type === "JSXExpressionContainer" &&
        parent.parent?.type === "JSXAttribute" &&
        parent.parent.name.type === "JSXIdentifier" &&
        EVENT_HANDLER_NAME.test(parent.parent.name.name)
      ) {
        return `a '${parent.parent.name.name}' handler`;
      }

      if (parent.type === "CallExpression") {
        const argIndex = parent.arguments.indexOf(
          outer as TSESTree.CallExpressionArgument,
        );
        if (
          argIndex >= 0 &&
          argIndex <= 1 &&
          ast.isFormMethod(ast.origin(code, parent.callee), "handleSubmit")
        ) {
          return "a handleSubmit() callback";
        }
        if (argIndex === 0 && ast.isEffectHook(code, parent.callee)) {
          return "an effect callback";
        }
      }

      return null;
    }

    function enclosingRestrictedContext(node: TSESTree.Node): string | null {
      let current: TSESTree.Node | undefined = node.parent;
      while (current) {
        if (
          current.type === "FunctionDeclaration" ||
          current.type === "FunctionExpression" ||
          current.type === "ArrowFunctionExpression"
        ) {
          return callbackContext(current);
        }
        current = current.parent;
      }
      return null;
    }

    function replacementTarget(
      node: TSESTree.CallExpression,
      watchBinding: ast.Origin,
    ): TSESTree.Node | null {
      const callee = ast.unwrap(node.callee);
      if (
        callee.type === "MemberExpression" &&
        !callee.computed &&
        callee.property.type === "Identifier" &&
        callee.property.name === "watch"
      ) {
        return callee.property;
      }
      if (callee.type === "Identifier") {
        const getValuesVar = ast.variableAt(code, callee, "getValues");
        if (getValuesVar && ast.isStable(code, getValuesVar)) {
          const def = getValuesVar.defs[0];
          if (def?.type === "Variable" && def.node.init) {
            const gvOrigin = ast.origin(code, def.node.init);
            const path = ast.bindingPath(def.node.id, "getValues");
            if (gvOrigin && path) {
              const fullOrigin: ast.Origin = {
                ...gvOrigin,
                path: [...gvOrigin.path, ...path],
              };
              if (
                ast.isFormMethod(fullOrigin, "getValues") &&
                fullOrigin.call === watchBinding.call
              ) {
                return callee;
              }
            }
          }
        }
      }
      return null;
    }

    return {
      CallExpression(node) {
        const watchBinding = ast.origin(code, node.callee);
        if (!ast.isFormMethod(watchBinding, "watch")) return;
        // Skip the deprecated watch(callback) overload handled by no-deprecated-watch-callback.
        const firstArg = node.arguments[0];
        if (
          firstArg &&
          firstArg.type !== "SpreadElement" &&
          ast.isFunction(code, firstArg)
        ) {
          return;
        }
        const restricted = enclosingRestrictedContext(node);
        if (!restricted) return;
        const target = replacementTarget(node, watchBinding);
        context.report({
          node,
          messageId: "avoidWatchInEventHandler",
          data: { context: restricted },
          suggest: target
            ? [
                {
                  messageId: "replaceWithGetValues",
                  fix(fixer) {
                    return fixer.replaceText(target, "getValues");
                  },
                },
              ]
            : undefined,
        });
      },
    };
  },
});
