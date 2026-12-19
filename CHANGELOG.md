# Changelog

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
