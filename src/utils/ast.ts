import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

export type SourceCode = TSESLint.SourceCode;

function containsJSX(node: TSESTree.Node): boolean {
  if (node.type === "JSXElement" || node.type === "JSXFragment") return true;
  if (
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression"
  )
    return false;
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent" || !value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      if (
        value.some(
          (item) =>
            item &&
            typeof item === "object" &&
            "type" in item &&
            containsJSX(item as TSESTree.Node),
        )
      )
        return true;
    } else if ("type" in value && containsJSX(value as TSESTree.Node)) {
      return true;
    }
  }
  return false;
}

function bodyReturnsJSX(node: TSESTree.Node): boolean {
  if (
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression"
  )
    return false;
  if (node.type === "ReturnStatement") {
    return !!node.argument && containsJSX(node.argument);
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent" || !value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      if (
        value.some(
          (item) =>
            item &&
            typeof item === "object" &&
            "type" in item &&
            bodyReturnsJSX(item as TSESTree.Node),
        )
      )
        return true;
    } else if ("type" in value && bodyReturnsJSX(value as TSESTree.Node)) {
      return true;
    }
  }
  return false;
}

export function functionReturnsJSX(
  fn:
    | TSESTree.FunctionDeclaration
    | TSESTree.FunctionExpression
    | TSESTree.ArrowFunctionExpression,
): boolean {
  if (fn.body.type === "BlockStatement") {
    return fn.body.body.some((stmt) => bodyReturnsJSX(stmt));
  }
  return containsJSX(fn.body);
}

export function unwrap(node: TSESTree.Node): TSESTree.Node {
  while (
    node.type === "TSAsExpression" ||
    node.type === "TSTypeAssertion" ||
    node.type === "TSNonNullExpression" ||
    node.type === "TSSatisfiesExpression" ||
    node.type === "ChainExpression"
  )
    node = node.expression;
  return node;
}

export function propertyName(
  node: TSESTree.Node,
  computed = false,
): string | null {
  if (
    !computed &&
    (node.type === "Identifier" || node.type === "JSXIdentifier")
  )
    return node.name;
  if (node.type === "Literal" && typeof node.value === "string")
    return node.value;
  if (node.type === "TemplateLiteral" && node.expressions.length === 0)
    return node.quasis[0].value.cooked ?? null;
  return null;
}

export function variableAt(
  code: SourceCode,
  node: TSESTree.Node,
  name: string,
): TSESLint.Scope.Variable | null {
  let scope: TSESLint.Scope.Scope | null = code.getScope(node);
  while (scope) {
    const variable = scope.set.get(name);
    if (variable) return variable;
    scope = scope.upper;
  }
  return null;
}

/** Include assertions and optional-chain wrappers when walking out from a reference. */
export function outerExpression(node: TSESTree.Node): TSESTree.Node {
  while (node.parent && unwrap(node.parent) === unwrap(node))
    node = node.parent;
  return node;
}

export function bindingPath(
  pattern: TSESTree.Node,
  name: string,
): string[] | null {
  if (pattern.type === "Identifier") return pattern.name === name ? [] : null;
  if (pattern.type !== "ObjectPattern") return null;
  for (const prop of pattern.properties) {
    if (prop.type !== "Property") continue;
    const key = propertyName(prop.key, prop.computed);
    const rest = bindingPath(prop.value, name);
    if (key !== null && rest !== null) return [key, ...rest];
  }
  return null;
}
