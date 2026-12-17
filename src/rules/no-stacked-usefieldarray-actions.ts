import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../utils/createRule.js";
import * as ast from "../utils/bindings.js";

const ACTIONS = new Set([
  "append",
  "prepend",
  "insert",
  "remove",
  "swap",
  "move",
  "update",
  "replace",
]);

const LOOP_BATCH_ACTIONS = new Set(["append", "prepend"]);

const CONTROL_FLOW_STATEMENTS = new Set([
  "IfStatement",
  "SwitchStatement",
  "TryStatement",
  "ForStatement",
  "ForInStatement",
  "ForOfStatement",
  "WhileStatement",
  "DoWhileStatement",
  "ReturnStatement",
  "ThrowStatement",
  "BreakStatement",
  "ContinueStatement",
  "LabeledStatement",
  "WithStatement",
]);

function containsSuspensionOrExit(node: TSESTree.Node): boolean {
  if (
    node.type === "AwaitExpression" ||
    node.type === "YieldExpression" ||
    node.type === "ReturnStatement" ||
    node.type === "ThrowStatement" ||
    node.type === "BreakStatement" ||
    node.type === "ContinueStatement"
  )
    return true;
  if (
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression" ||
    node.type === "ClassDeclaration" ||
    node.type === "ClassExpression"
  )
    return false;
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent" || !value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (
          item &&
          typeof item === "object" &&
          "type" in item &&
          containsSuspensionOrExit(item as TSESTree.Node)
        )
          return true;
      }
    } else if (
      "type" in value &&
      containsSuspensionOrExit(value as TSESTree.Node)
    )
      return true;
  }
  return false;
}

export default createRule<[], "avoidStackingActions">({
  name: "no-stacked-usefieldarray-actions",
  meta: {
    type: "suggestion",
    docs: {
      description: "disallow consecutive actions on the same field array.",
      recommended: false,
      requiresTypeChecking: false,
    },
    schema: [],
    messages: {
      avoidStackingActions:
        "Avoid stacking multiple actions on the same useFieldArray() instance. Move {{action}}() into a later render/effect or a separate callback.",
    },
  },
  defaultOptions: [],
  create(context) {
    const code = context.sourceCode;

    function fieldArrayAction(
      call: TSESTree.Node | null | undefined,
      allowed = ACTIONS,
    ) {
      if (!call || call.type !== "CallExpression") return null;
      const binding = ast.origin(code, call.callee);
      if (
        !binding?.call ||
        binding.path.length !== 1 ||
        !allowed.has(binding.path[0]) ||
        !ast.isHook({ ...binding, path: [] }, ["useFieldArray"])
      )
        return null;
      return { call, action: binding.path[0], instance: binding.call };
    }

    function reportLoopStatements(statements: TSESTree.Statement[]) {
      if (statements.some((stmt) => containsSuspensionOrExit(stmt))) return;
      for (const stmt of statements) {
        if (stmt.type !== "ExpressionStatement") continue;
        const match = fieldArrayAction(
          ast.unwrap(stmt.expression),
          LOOP_BATCH_ACTIONS,
        );
        if (match)
          context.report({
            node: match.call,
            messageId: "avoidStackingActions",
            data: { action: match.action },
          });
      }
    }

    function checkLoop(
      node:
        | TSESTree.ForStatement
        | TSESTree.ForInStatement
        | TSESTree.ForOfStatement
        | TSESTree.WhileStatement
        | TSESTree.DoWhileStatement,
    ) {
      const statements =
        node.body.type === "BlockStatement" ? node.body.body : [node.body];
      reportLoopStatements(statements);
    }

    return {
      ForStatement: checkLoop,
      ForInStatement: checkLoop,
      ForOfStatement: checkLoop,
      WhileStatement: checkLoop,
      DoWhileStatement: checkLoop,
      CallExpression(node) {
        const callee = ast.unwrap(node.callee);
        if (
          callee.type !== "MemberExpression" ||
          ast.propertyName(callee.property, callee.computed) !== "forEach"
        )
          return;
        const callback = node.arguments[0];
        if (
          !callback ||
          (callback.type !== "ArrowFunctionExpression" &&
            callback.type !== "FunctionExpression") ||
          callback.async ||
          callback.generator
        )
          return;
        if (callback.body.type === "BlockStatement") {
          reportLoopStatements(callback.body.body);
          return;
        }
        if (containsSuspensionOrExit(callback.body)) return;
        const match = fieldArrayAction(
          ast.unwrap(callback.body),
          LOOP_BATCH_ACTIONS,
        );
        if (match)
          context.report({
            node: match.call,
            messageId: "avoidStackingActions",
            data: { action: match.action },
          });
      },
      "BlockStatement:exit"(node) {
        const seen = new Set<TSESTree.Node>();
        for (const statement of node.body) {
          if (
            CONTROL_FLOW_STATEMENTS.has(statement.type) ||
            containsSuspensionOrExit(statement)
          ) {
            seen.clear();
            continue;
          }
          if (statement.type !== "ExpressionStatement") continue;
          const match = fieldArrayAction(ast.unwrap(statement.expression));
          if (!match) continue;
          if (seen.has(match.instance))
            context.report({
              node: match.call,
              messageId: "avoidStackingActions",
              data: { action: match.action },
            });
          seen.add(match.instance);
        }
      },
    };
  },
});
