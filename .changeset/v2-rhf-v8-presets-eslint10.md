---
"eslint-plugin-better-react-hook-form": major
---

Add React Hook Form v8 support, promote proven correctness and lifecycle rules into `recommended` and `strict`, require ESLint 10+ flat config, remove the last runtime dependency, and migrate the bundler from `tsup` to `tsdown`.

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
