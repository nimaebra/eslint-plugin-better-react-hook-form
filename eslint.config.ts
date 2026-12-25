import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPlugin from "eslint-plugin-eslint-plugin";
import unicorn from "eslint-plugin-unicorn";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: ["dist/**", "coverage/**", "examples/**", "node_modules/**"],
  },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.ts"],
    extends: [
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // TSESTree node.type uses an enum while rules compare against standard ESTree string literals.
      "@typescript-eslint/no-unsafe-enum-comparison": "off",
    },
  },
  {
    files: ["**/*.{ts,mjs,cjs}"],
    plugins: { unicorn },
    rules: {
      "unicorn/prefer-node-protocol": "error",
      "unicorn/prefer-string-replace-all": "error",
      "unicorn/prefer-string-starts-ends-with": "error",
      "unicorn/prefer-array-some": "error",
      "unicorn/prefer-array-find": "error",
      "unicorn/prefer-set-has": "error",
      "unicorn/no-useless-spread": "error",
      "unicorn/no-useless-undefined": "error",
      "unicorn/throw-new-error": "error",
    },
  },
  {
    files: ["src/rules/**/*.ts"],
    ignores: ["src/rules/registry.ts"],
    extends: [eslintPlugin.configs["rules-recommended"]],
    rules: {
      "eslint-plugin/require-meta-docs-description": "error",
    },
  },
  {
    files: ["tests/rules/**/*.test.ts"],
    extends: [eslintPlugin.configs["tests-recommended"]],
    rules: {
      "eslint-plugin/consistent-output": "error",
    },
  },
  {
    files: ["tests/**/*.test.ts"],
    extends: [vitest.configs.recommended],
    rules: {
      // RuleTester files use tester.run(...) rather than top-level it() blocks.
      "vitest/expect-expect": "off",
    },
  },
  eslintConfigPrettier,
);
