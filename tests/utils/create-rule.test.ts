import { describe, expect, it } from "vitest";
import type { TSESLint } from "@typescript-eslint/utils";
import { createRule } from "../../src/utils/createRule.js";

describe("createRule", () => {
  it("attaches canonical docs URL and resolves default or explicit options", () => {
    const received: Array<readonly [{ flag: boolean }]> = [];
    const rule = createRule<[{ flag: boolean }], "testMessage">({
      name: "example-rule",
      meta: {
        type: "problem",
        docs: {
          description: "example rule",
          recommended: false,
          requiresTypeChecking: false,
        },
        schema: [
          {
            type: "object",
            properties: { flag: { type: "boolean" } },
            additionalProperties: false,
          },
        ],
        messages: { testMessage: "Example" },
      },
      defaultOptions: [{ flag: false }],
      create(_context, options) {
        received.push(options);
        return {};
      },
    });

    expect(rule.meta.docs?.url).toBe(
      "https://github.com/nimaebra/eslint-plugin-better-react-hook-form/blob/main/docs/rules/example-rule.md",
    );

    rule.create({ options: [] } as unknown as TSESLint.RuleContext<
      "testMessage",
      [{ flag: boolean }]
    >);
    rule.create({
      options: [{ flag: true }],
    } as unknown as TSESLint.RuleContext<"testMessage", [{ flag: boolean }]>);

    expect(received).toEqual([[{ flag: false }], [{ flag: true }]]);
  });

  it("prefers meta.defaultOptions when provided", () => {
    const received: Array<readonly [string]> = [];
    const rule = createRule<[string], "testMessage">({
      name: "meta-default-rule",
      meta: {
        type: "suggestion",
        docs: { description: "meta default rule" },
        defaultOptions: ["from-meta"],
        schema: [{ type: "string" }],
        messages: { testMessage: "Example" },
      },
      defaultOptions: ["fallback"],
      create(_context, options) {
        received.push(options);
        return {};
      },
    });

    rule.create({ options: [] } as unknown as TSESLint.RuleContext<
      "testMessage",
      [string]
    >);

    expect(received).toEqual([["from-meta"]]);
  });
});
