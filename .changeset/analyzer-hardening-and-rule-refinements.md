---
"eslint-plugin-better-react-hook-form": minor
---

Harden the static analyzer, refine existing rules, and expand documentation:

- Split `src/utils/bindings.ts` into focused AST, stability, and binding modules with direct scope/parser unit tests and `createFormControl()` (`>=7.55.0`) support across form-method rules.
- Enhance `no-double-register` to resolve stable `register()` aliases and detect duplicate `register()` spreads on the same element.
- Enhance `usefieldarray-require-field-id-key` to support `.flatMap()`, row-preserving chains (`.filter`, `.slice`, `.toSorted`, `.toReversed`), logical/`switch`/`try` returns, and template/concatenated index keys.
- Enhance `no-register-bracket-syntax` with autofixes for static templates, editor suggestions for dynamic templates, and diagnostic reporting for immutable local path aliases.
- Enhance `no-conflicting-value-transforms` (`Number`, `parseInt`, `useCallback`, `.bind`), `no-form-methods-object-in-deps` (`useInsertionEffect`, `useImperativeHandle`, TypeScript assertions), `no-duplicate-usefieldarray` (shared omitted-`control` instances and `createFormControl().control`), `no-empty-usefieldarray-action` (`replace`, sparse arrays, empty object spreads), `no-stacked-usefieldarray-actions` (non-adjacent synchronous calls and synchronous `append`/`prepend` loops), and `prefer-useformstate-over-formstate-context` (`AssignmentPattern` destructuring defaults).
- Add executable valid edge-case examples to all 14 rule docs and publish [Configuration Recipes and Troubleshooting](docs/recipes.md).
