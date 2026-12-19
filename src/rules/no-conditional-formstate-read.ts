import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const FORM_STATE_PROPS = new Set([
  "errors",
  "isDirty",
  "dirtyFields",
  "touchedFields",
  "isValid",
  "isValidating",
  "validatingFields",
  "isSubmitted",
  "isSubmitSuccessful",
  "isSubmitting",
  "submitCount",
  "isLoading",
  "isReady",
  "disabled",
]);

type FunctionNode =
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression;

interface ReadRecord {
  instance: TSESTree.Node;
  name: string;
  node: TSESTree.Node;
}

interface FunctionTracker {
  unconditional: Set<string>;
  conditional: ReadRecord[];
}

function readKey(instance: TSESTree.Node, name: string): string {
  return `${instance.range[0]}:${instance.range[1]}:${name}`;
}

function isConditionalWithin(
  node: TSESTree.Node,
  fn: FunctionNode,
): boolean | null {
  let current: TSESTree.Node = node;
  let conditional = false;
  while (current.parent && current.parent !== fn) {
    const parent = current.parent;
    if (
      parent.type === "FunctionDeclaration" ||
      parent.type === "FunctionExpression" ||
      parent.type === "ArrowFunctionExpression"
    )
      return null;
    if (
      (parent.type === "LogicalExpression" && parent.right === current) ||
      (parent.type === "ConditionalExpression" &&
        (parent.consequent === current || parent.alternate === current)) ||
      (parent.type === "IfStatement" &&
        (parent.consequent === current || parent.alternate === current)) ||
      parent.type === "SwitchCase"
    ) {
      conditional = true;
    }
    current = parent;
  }
  return conditional;
}

function formStateOrigin(
  code: Parameters<typeof ast.origin>[0],
  node: TSESTree.Node,
): ast.Origin | null {
  const binding = ast.origin(code, node);
  if (
    ast.isHook(
      binding,
      ["useForm", "useFormContext", "useController"],
      ["formState"],
    ) ||
    ast.isHook(binding, ["useFormState"])
  )
    return binding;
  return null;
}

export default createRule<[], "conditionalFormStateRead">({
  name: "no-conditional-formstate-read",
  meta: {
    type: "problem",
    docs: {
      description:
        "disallow reading formState proxy properties only inside conditional branches without an unconditional render read.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      conditionalFormStateRead:
        "formState.{{name}} is read only conditionally. Destructure or read it unconditionally during render so the Proxy subscribes to updates.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;
    const stack: Array<{ node: FunctionNode; tracker: FunctionTracker }> = [];
    const instanceKeys = new Map<TSESTree.Node, number>();
    let nextId = 0;

    function keyFor(instance: TSESTree.Node, name: string): string {
      let id = instanceKeys.get(instance);
      if (id === undefined) {
        id = nextId++;
        instanceKeys.set(instance, id);
      }
      return `${id}:${name}:${readKey(instance, name)}`;
    }

    function record(
      instance: TSESTree.Node,
      name: string,
      node: TSESTree.Node,
    ) {
      const top = stack.at(-1);
      if (!top) return;
      const conditional = isConditionalWithin(node, top.node);
      if (conditional === null) return;
      if (conditional) top.tracker.conditional.push({ instance, name, node });
      else top.tracker.unconditional.add(keyFor(instance, name));
    }

    function enterFn(node: FunctionNode) {
      stack.push({
        node,
        tracker: { unconditional: new Set(), conditional: [] },
      });
    }

    function exitFn() {
      const entry = stack.pop();
      if (!entry) return;
      for (const read of entry.tracker.conditional) {
        if (
          !entry.tracker.unconditional.has(keyFor(read.instance, read.name))
        ) {
          context.report({
            node: read.node,
            messageId: "conditionalFormStateRead",
            data: { name: read.name },
          });
        }
      }
    }

    function checkPattern(
      pattern: TSESTree.Node,
      path: string[],
      instance: TSESTree.Node,
      isDirectFormState: boolean,
    ) {
      if (pattern.type === "AssignmentPattern") {
        checkPattern(pattern.left, path, instance, isDirectFormState);
        return;
      }
      if (pattern.type !== "ObjectPattern") return;
      for (const prop of pattern.properties) {
        if (prop.type !== "Property") continue;
        const name = ast.propertyName(prop.key, prop.computed);
        if (!name) continue;
        const nextPath = [...path, name];
        if (
          ((isDirectFormState && path.length === 0) ||
            (path.length === 1 && path[0] === "formState")) &&
          FORM_STATE_PROPS.has(name)
        ) {
          record(instance, name, prop.key);
        } else {
          checkPattern(prop.value, nextPath, instance, isDirectFormState);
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
      VariableDeclarator(node) {
        if (!node.init) return;
        const directState = formStateOrigin(code, node.init);
        if (directState?.call) {
          checkPattern(node.id, [], directState.call, true);
          return;
        }
        const binding = ast.origin(code, node.init);
        if (
          ast.isHook(binding, ["useForm", "useFormContext", "useController"]) &&
          binding.call
        ) {
          checkPattern(node.id, [], binding.call, false);
        }
      },
      MemberExpression(node) {
        const name = ast.propertyName(node.property, node.computed);
        if (!name || !FORM_STATE_PROPS.has(name)) return;
        const state = formStateOrigin(code, node.object);
        if (!state?.call) return;
        record(state.call, name, node.property);
      },
    };
  },
});
