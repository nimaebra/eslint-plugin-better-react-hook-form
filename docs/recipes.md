# Configuration Recipes and Troubleshooting

Practical setup recipes for `eslint-plugin-better-react-hook-form` with ESLint 10 flat configuration, TypeScript, modern frameworks, and React Hook Form `>=7.55.0 <8 || >=8.0.0-beta.0 <9`.

## ESLint 10 Flat Config (TypeScript + TSX)

```js
// eslint.config.mjs
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...betterReactHookForm.flatConfigs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
);
```

To evaluate all rules (including opt-in correctness checks), replace `flatConfigs.recommended` with `flatConfigs.all` or override individual rules after the preset.

## Next.js (Flat Config)

Compose the plugin after `eslint-config-next` (or Next.js flat config presets) and limit TSX JSX options if needed:

```js
// eslint.config.mjs
import nextVitals from "eslint-config-next/core-web-vitals";
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default [...nextVitals, ...betterReactHookForm.flatConfigs.recommended];
```

## Vite + React

```js
// eslint.config.js
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default tseslint.config(
  { ignores: ["dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...betterReactHookForm.flatConfigs.strict,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
);
```

## Monorepo / Shared ESLint Configs

`react-hook-form` is an optional peer dependency (`peerDependenciesMeta.react-hook-form.optional: true`). Shared workspace ESLint config packages can depend on `eslint-plugin-better-react-hook-form` without installing `react-hook-form` in the config package itself.

## `createFormControl()` (`react-hook-form >= 7.55.0`)

Methods and controls returned by `createFormControl()` (both `form.register` and `form.formControl.register`, as well as `setValue`, `watch`, and `control`) are resolved by the plugin's rules just like `useForm()` and `useFormContext()`. Module-level `createFormControl()` instances are intentionally allowed in React hook dependency arrays by `no-form-methods-object-in-deps`.

## React Compiler Guidance

- `watch()` and direct `formState` reads remain valid APIs in `react-hook-form`.
- When using React Compiler, follow the [React Hook Form `watch` documentation](https://react-hook-form.com/docs/useform/watch): prefer `useWatch()` or `subscribe()` for isolated updates, or opt out of compilation with `"use no memo"` where appropriate.
- Do not enable `no-deprecated-watch-callback` with an autofix expectation; migrating `watch(callback)` to `subscribe()` changes callback arguments and cleanup semantics.

## Troubleshooting: Why Didn't a Rule Fire?

This plugin enforces **zero-false-positive local static analysis** and skips cases it cannot prove within a single file:

1. **Custom hook wrappers (`useCustomForm()`)**: Rules only track bindings imported directly from `"react-hook-form"`. Wrapper hooks from other modules are skipped.
2. **Mutated bindings or unknown spreads**: If you reassign a method (`form.register = ...`), mutate it via `Object.assign` / `Reflect.set`, or spread an unknown object (`{ ...props }`) after known properties, tracking stops conservatively.
3. **Type-only imports**: `import type { useForm }` does not create runtime calls and is ignored.
4. **Conditional or cross-component instances**: Rules like `no-duplicate-usefieldarray` only inspect unconditional direct calls within the same function body and skip conditional branches or child components.
