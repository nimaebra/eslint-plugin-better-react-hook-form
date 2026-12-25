---
"eslint-plugin-better-react-hook-form": minor
---

Add five opt-in React Hook Form rules (enabled as errors in `all`, preserving `recommended`, `strict`, and `recommendedV8`), harden edge-case test coverage, and modernize contributor tooling:

- **`no-register-prop-override`**: Disallow passing `name`, `onChange`, `onBlur`, or `ref` alongside `{...register()}` on the same JSX element.
- **`no-direct-fields-mutation`**: Disallow mutating `useFieldArray().fields` in place.
- **`no-watch-in-event-handler`**: Disallow calling value-reading `watch()` inside JSX event handlers, `handleSubmit()` callbacks, or React effects (prefer `getValues()`).
- **`no-set-value-whole-field-array`**: Disallow calling `setValue()` on a whole field array managed by `useFieldArray()` (prefer `replace()`).
- **`no-form-provider-methods-prop`**: Disallow passing a whole `useForm()`/`useFormContext()` object as a named prop on `<FormProvider>` instead of spreading `{...methods}` (includes an editor suggestion).

Also migrate repository tooling configs to TypeScript (`eslint.config.ts`, `prettier.config.ts`, `commitlint.config.ts`, `commitlint.pr.config.ts`, `lint-staged.config.ts`), add `lint-staged` with Husky pre-commit integration, expand the repository ESLint setup with type-checked TypeScript, `eslint-plugin-eslint-plugin`, `@vitest/eslint-plugin`, and curated `eslint-plugin-unicorn` rules, upgrade compatible devDependencies, and add npm downloads, zero-dependency, and ESLint peer-version badges to the README.
