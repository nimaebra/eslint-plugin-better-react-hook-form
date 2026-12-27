# Changelog

## 2.2.0

### Minor Changes

- 0bc6989: Add `strictV8` preset, custom `importSources` and `customHooks` settings, five new opt-in rules (39 total), and safe editor suggestions on five existing rules while keeping `recommended`, `strict`, and `recommendedV8` unchanged:

  - **Settings**: Add optional `settings["better-react-hook-form"].importSources` and `customHooks` so rules analyze internal re-export packages and custom wrapper hooks (supporting `useForm`, `useFormContext`, `useController`, `useFieldArray`, `useFormState`, `useWatch`, and `createFormControl`). Also export `BetterReactHookFormSettings`, `CustomHookTarget`, and `ReactHookFormVersion` types.
  - **Preset**: Add `flatConfigs.strictV8` / `configs.strictV8` combining `recommendedV8` with `strict`'s subscription, lifecycle, and sequencing warnings.
  - **New opt-in rules** (enabled as errors in `all` only):
    - **`no-controller-prop-override`**: Disallow passing `name`, `value`, `onChange`, `onBlur`, or `ref` alongside `Controller`/`useController` `{...field}` spreads.
    - **`no-get-values-in-render`**: Disallow calling `getValues()` during render where it does not subscribe to form updates.
    - **`no-is-valid-with-on-submit`**: Disallow reading `formState.isValid` with a locally proven `useForm()`/`createFormControl()` in `'onSubmit'` validation mode.
    - **`no-deprecated-devtools-import`**: Disallow importing from `@hookform/devtools` in favor of `react-hook-form/devtools` (with editor suggestion).
    - **`no-bare-use-watch`**: Disallow unscoped `useWatch()` calls without a `name` option.
  - **Editor suggestions** (`hasSuggestions: true`) added to:
    - `no-unawaited-trigger` (`addAwait` inside `async` functions)
    - `no-unsubscribed-subscribe` (`returnUnsubscribe` when last statement with no other returns)
    - `no-watch-in-event-handler` (`replaceWithGetValues` when safe in scope or member call)
    - `no-removed-field-array-key-name` (`removeKeyName` on inline option objects)
    - `usefieldarray-require-field-id-key` (`useGeneratedKey` on JSX elements with identifier row params)

## 2.1.0

### Minor Changes

- bdf623c: Add five opt-in React Hook Form rules (enabled as errors in `all`, preserving `recommended`, `strict`, and `recommendedV8`), harden edge-case test coverage, and modernize contributor tooling:

  - **`no-register-prop-override`**: Disallow passing `name`, `onChange`, `onBlur`, or `ref` alongside `{...register()}` on the same JSX element.
  - **`no-direct-fields-mutation`**: Disallow mutating `useFieldArray().fields` in place.
  - **`no-watch-in-event-handler`**: Disallow calling value-reading `watch()` inside JSX event handlers, `handleSubmit()` callbacks, or React effects (prefer `getValues()`).
  - **`no-set-value-whole-field-array`**: Disallow calling `setValue()` on a whole field array managed by `useFieldArray()` (prefer `replace()`).
  - **`no-form-provider-methods-prop`**: Disallow passing a whole `useForm()`/`useFormContext()` object as a named prop on `<FormProvider>` instead of spreading `{...methods}` (includes an editor suggestion).

  Also migrate repository tooling configs to TypeScript (`eslint.config.ts`, `prettier.config.ts`, `commitlint.config.ts`, `commitlint.pr.config.ts`, `lint-staged.config.ts`), add `lint-staged` with Husky pre-commit integration, expand the repository ESLint setup with type-checked TypeScript, `eslint-plugin-eslint-plugin`, `@vitest/eslint-plugin`, and curated `eslint-plugin-unicorn` rules, upgrade compatible devDependencies, and add npm downloads, zero-dependency, and ESLint peer-version badges to the README.

## 2.0.0

### Major Changes

- 0555689: Add React Hook Form v8 support, promote proven correctness and lifecycle rules into `recommended` and `strict`, require ESLint 10+ flat config, remove the last runtime dependency, and migrate the bundler from `tsup` to `tsdown`.

  ### Breaking Changes
  - **ESLint 10+ flat config only:** Dropped ESLint 9 support, legacy `.eslintrc` configs, the `LegacyConfigMap` type export, and the `configs["flat/recommended"]` alias. Both `plugin.configs` and `plugin.flatConfigs` now expose flat-config arrays (`Linter.Config[]`).
  - **Node.js engine floor:** Raised `engines.node` to `^22.18.0 || >=24.0.0`.
  - **Zero runtime dependencies:** Removed `@types/eslint` from `dependencies` (ESLint 10 bundles its own declarations).
  - **Preset promotions:**
    - Promoted 8 correctness rules into `recommended` (`error`): `no-undefined-set-value`, `no-undefined-controller-on-change`, `no-duplicate-usefieldarray`, `no-discarded-handle-submit`, `no-unsubscribed-subscribe`, `no-unawaited-trigger`, `no-unsupported-controller-rules`, and `no-conflicting-form-validation`.
    - Promoted 4 lifecycle and performance rules into `strict` (`warn`): `no-conditional-formstate-read`, `no-should-unregister-in-field-array`, `no-reset-in-submit-handler`, and `no-bare-watch`.

  ### Features
  - **React Hook Form v8 support:**
    - Widened `peerDependencies["react-hook-form"]` to `>=7.55.0 <8 || >=8.0.0-beta.0 <9`.
    - Added `flatConfigs.recommendedV8` / `configs.recommendedV8`, which sets `settings["better-react-hook-form"].reactHookFormVersion` to `"8"`, enables the new v8 migration rules, and escalates `no-deprecated-watch-callback` to `error`.
    - Added 3 new rules:
      - `no-unstable-method-in-deps`
      - `no-removed-field-array-key-name`
      - `no-deprecated-watch-component-names-prop` (autofixable)
    - Adapted `usefieldarray-require-field-id-key` (expects `field.key` and ignores `keyName` in v8 mode) and `no-empty-usefieldarray-action` (allows primitive `null`/`undefined` payloads in v8 mode).

  ### Build
  - Migrated bundler from `tsup` to `tsdown`.

## 1.3.0

### Minor Changes

- 4694313: Add 12 opt-in React Hook Form correctness, lifecycle, proxy-subscription, and performance rules (all enabled as errors in `all`, preserving existing v1 `recommended` and `strict` presets):

  - `no-discarded-handle-submit`
  - `no-unsubscribed-subscribe`
  - `no-unawaited-trigger`
  - `no-unsupported-controller-rules`
  - `no-conflicting-form-validation`
  - `no-conditional-formstate-read`
  - `no-should-unregister-in-field-array`
  - `no-reset-in-submit-handler`
  - `no-register-rules-with-resolver`
  - `no-form-mutation-during-render`
  - `no-bare-watch`
  - `no-inline-resolver-schema`

  Also extract shared `staticString`, `resolveFieldsOrigin`, `isEffectHook`, and `outerExpression` helpers in `src/utils/bindings.ts` with direct unit test coverage, plus executable rule docs for every new rule.

## 1.2.0

### Minor Changes

- 9b3862f: Harden the static analyzer, refine existing rules, and expand documentation:

  - Split `src/utils/bindings.ts` into focused AST, stability, and binding modules with direct scope/parser unit tests and `createFormControl()` (`>=7.55.0`) support across form-method rules.
  - Enhance `no-double-register` to resolve stable `register()` aliases and detect duplicate `register()` spreads on the same element.
  - Enhance `usefieldarray-require-field-id-key` to support `.flatMap()`, row-preserving chains (`.filter`, `.slice`, `.toSorted`, `.toReversed`), logical/`switch`/`try` returns, and template/concatenated index keys.
  - Enhance `no-register-bracket-syntax` with autofixes for static templates, editor suggestions for dynamic templates, and diagnostic reporting for immutable local path aliases.
  - Enhance `no-conflicting-value-transforms` (`Number`, `parseInt`, `useCallback`, `.bind`), `no-form-methods-object-in-deps` (`useInsertionEffect`, `useImperativeHandle`, TypeScript assertions), `no-duplicate-usefieldarray` (shared omitted-`control` instances and `createFormControl().control`), `no-empty-usefieldarray-action` (`replace`, sparse arrays, empty object spreads), `no-stacked-usefieldarray-actions` (non-adjacent synchronous calls and synchronous `append`/`prepend` loops), and `prefer-useformstate-over-formstate-context` (`AssignmentPattern` destructuring defaults).
  - Add executable valid edge-case examples to all 14 rule docs and publish [Configuration Recipes and Troubleshooting](docs/recipes.md).

## 1.1.1

### Patch Changes

- df6fab9: Remove the runtime `@typescript-eslint/utils` dependency by replacing its two helper calls with zero-dependency local implementations, eliminating transitive production security advisories (`cross-spawn`, `minimatch`, `semver`) for consumers.

  This is the first npm publication to include the three opt-in correctness rules introduced in `1.1.0`: `no-undefined-set-value`, `no-undefined-controller-on-change`, and `no-duplicate-usefieldarray`.

## 1.1.0

### Minor Changes

- faf334e: Add three syntax-only correctness rules: `no-undefined-set-value`, `no-undefined-controller-on-change`, and `no-duplicate-usefieldarray`. They report only missing/proven undefined call values or duplicate arrays with the same proven control and static name in one function. Uncertain relationships are skipped and no autofixes are offered.

  Enable the new rules individually or through `all`. Preserve existing `recommended` and `strict` preset membership and severities by making strict-only membership explicit in the rule registry.

## 1.0.0

### Major Changes

- Release the stable v1 API with eleven React Hook Form v7 rules, existing recommended/strict/all presets, flat and ESLint 9 legacy configuration, and ESM/CommonJS exports with declarations. Existing 0.1.0 configurations require no migration.

  Stop diagnostics and bracket-path fixes after direct Object/Reflect mutations and mutations through local member/destructuring aliases. Treat literal custom prototypes as uncertain options. Respect overwritten Controller render props and spread arguments that obscure React hook dependency positions. Report proven undefined field-array keys.

  Execute every rule document's incorrect/correct examples in integration tests and document the v1 compatibility policy, precise analysis limits, and release verification procedure.

## 0.1.0 — 2026-10-29

- Provide eleven rules for documented React Hook Form v7 usage, with recommended, strict, and all presets.
- Support ESLint 9/10, flat and ESLint 9 legacy configuration, and ESM/CommonJS consumers with declarations.
- Resolve lexical bindings and immutable aliases; handle custom field-array keys and conservative value analysis.
- Include checks for conflicting register transforms and undefined Controller defaults.
- Remove blanket bans on watch, direct formState reads, and values with shouldUnregister.
- Add contributor documentation, package smoke tests, and manually triggered npm publication.
- Suppress diagnostics and path fixes after method replacement through assertions, aliases, destructuring, and loop targets.
- Avoid false positives for overwritten field-key aliases and register argument spreads.
- Exercise every rule through installed JSX/TSX consumers and preserve declarations for early ESLint 9.
