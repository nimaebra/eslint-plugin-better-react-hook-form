# eslint-plugin-better-react-hook-form

[![npm version](https://img.shields.io/npm/v/eslint-plugin-better-react-hook-form.svg)](https://www.npmjs.com/package/eslint-plugin-better-react-hook-form)
[![npm downloads](https://img.shields.io/npm/dm/eslint-plugin-better-react-hook-form.svg)](https://www.npmjs.com/package/eslint-plugin-better-react-hook-form)
[![CI](https://github.com/nimaebra/eslint-plugin-better-react-hook-form/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nimaebra/eslint-plugin-better-react-hook-form/actions/workflows/ci.yml)
[![code coverage](https://codecov.io/gh/nimaebra/eslint-plugin-better-react-hook-form/branch/main/graph/badge.svg)](https://codecov.io/gh/nimaebra/eslint-plugin-better-react-hook-form)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![ESLint version](https://img.shields.io/npm/dependency-version/eslint-plugin-better-react-hook-form/peer/eslint.svg)](https://eslint.org/)
[![license](https://img.shields.io/npm/l/eslint-plugin-better-react-hook-form.svg)](LICENSE)
[![Node.js version](https://img.shields.io/node/v/eslint-plugin-better-react-hook-form.svg)](https://www.npmjs.com/package/eslint-plugin-better-react-hook-form)

[ESLint](https://eslint.org/) rules for safer, more maintainable [React Hook Form](https://react-hook-form.com/) usage.

`eslint-plugin-better-react-hook-form` helps catch double registration, incorrect field-array keys, ignored value transforms, and other documented React Hook Form mistakes.

The plugin ships with ESLint 10 flat-config presets for React Hook Form v7 and v8, plus individual rules you can enable as needed. The plugin has zero runtime dependencies.

## Rules

<!-- begin auto-generated rules list -->

💼 Configurations enabled in.\
⚠️ Configurations set to warn in.\
🌐 Set in the `all` configuration.\
✅ Set in the `recommended` configuration.\
8️⃣ Set in the `recommendedV8` configuration.\
🔒 Set in the `strict` configuration.\
🛡️ Set in the `strictV8` configuration.\
🔧 Automatically fixable by the [`--fix` CLI option](https://eslint.org/docs/user-guide/command-line-interface#--fix).\
💡 Manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

| Name                                                                                                   | Description                                                                                                                           | 💼             | ⚠️          | 🔧  | 💡  |
| :----------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :------------- | :---------- | :-- | :-- |
| [no-bare-use-watch](docs/rules/no-bare-use-watch.md)                                                   | disallow unscoped useWatch() calls that subscribe the component to all form changes.                                                  | 🌐             |             |     |     |
| [no-bare-watch](docs/rules/no-bare-watch.md)                                                           | disallow unscoped watch() calls that subscribe the component to all form changes.                                                     | 🌐             | 🔒 🛡️       |     |     |
| [no-conditional-formstate-read](docs/rules/no-conditional-formstate-read.md)                           | disallow reading formState proxy properties only inside conditional branches without an unconditional render read.                    | 🌐             | 🔒 🛡️       |     |     |
| [no-conflicting-form-validation](docs/rules/no-conflicting-form-validation.md)                         | disallow combining resolver and form-level validate in useForm() or createFormControl().                                              | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-conflicting-value-transforms](docs/rules/no-conflicting-value-transforms.md)                       | disallow conflicting register value transforms.                                                                                       | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-controller-prop-override](docs/rules/no-controller-prop-override.md)                               | disallow passing name, value, onChange, onBlur, or ref alongside Controller/useController {...field} spreads on the same JSX element. | 🌐             |             |     |     |
| [no-deprecated-devtools-import](docs/rules/no-deprecated-devtools-import.md)                           | disallow importing from the legacy @hookform/devtools package in favor of react-hook-form/devtools.                                   | 🌐             |             |     | 💡  |
| [no-deprecated-watch-callback](docs/rules/no-deprecated-watch-callback.md)                             | disallow the deprecated watch(callback) overload and prefer subscribe().                                                              | 🌐 8️⃣ 🛡️       | ✅ 🔒       |     |     |
| [no-deprecated-watch-component-names-prop](docs/rules/no-deprecated-watch-component-names-prop.md)     | disallow the deprecated names prop on Watch and require name instead.                                                                 | 🌐 8️⃣ 🛡️       |             | 🔧  |     |
| [no-direct-fields-mutation](docs/rules/no-direct-fields-mutation.md)                                   | disallow mutating the fields array returned by useFieldArray() in place.                                                              | 🌐             |             |     |     |
| [no-discarded-handle-submit](docs/rules/no-discarded-handle-submit.md)                                 | disallow discarding the handler returned by handleSubmit().                                                                           | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-double-register](docs/rules/no-double-register.md)                                                 | disallow register() and Controller field props on the same element.                                                                   | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-duplicate-usefieldarray](docs/rules/no-duplicate-usefieldarray.md)                                 | disallow duplicate field arrays for the same name and control.                                                                        | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-empty-usefieldarray-action](docs/rules/no-empty-usefieldarray-action.md)                           | require non-empty row values for useFieldArray actions.                                                                               | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-form-methods-object-in-deps](docs/rules/no-form-methods-object-in-deps.md)                         | disallow whole form method objects in React hook dependency arrays.                                                                   | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-form-mutation-during-render](docs/rules/no-form-mutation-during-render.md)                         | disallow calling form or field-array mutators directly during component render.                                                       | 🌐             |             |     |     |
| [no-form-provider-methods-prop](docs/rules/no-form-provider-methods-prop.md)                           | disallow passing a whole useForm() or useFormContext() object as a named prop on FormProvider.                                        | 🌐             |             |     | 💡  |
| [no-get-values-in-render](docs/rules/no-get-values-in-render.md)                                       | disallow calling getValues() during render where it does not subscribe to form updates.                                               | 🌐             |             |     |     |
| [no-inline-resolver-schema](docs/rules/no-inline-resolver-schema.md)                                   | disallow constructing static validation schemas inline inside useForm({ resolver }).                                                  | 🌐             |             |     |     |
| [no-is-valid-with-on-submit](docs/rules/no-is-valid-with-on-submit.md)                                 | disallow reading formState.isValid with useForm() or createFormControl() in 'onSubmit' validation mode.                               | 🌐             |             |     |     |
| [no-nested-form-provider](docs/rules/no-nested-form-provider.md)                                       | disallow nesting React Hook Form providers.                                                                                           | 🌐             | ✅ 8️⃣ 🔒 🛡️ |     |     |
| [no-register-bracket-syntax](docs/rules/no-register-bracket-syntax.md)                                 | require dot syntax in register field paths.                                                                                           | 🌐 ✅ 8️⃣ 🔒 🛡️ |             | 🔧  | 💡  |
| [no-register-prop-override](docs/rules/no-register-prop-override.md)                                   | disallow passing name, onChange, onBlur, or ref alongside {...register()} on the same JSX element.                                    | 🌐             |             |     |     |
| [no-register-rules-with-resolver](docs/rules/no-register-rules-with-resolver.md)                       | disallow field-level validation rules when a resolver is active on the same form.                                                     | 🌐             |             |     |     |
| [no-removed-field-array-key-name](docs/rules/no-removed-field-array-key-name.md)                       | disallow the removed keyName option in useFieldArray() for React Hook Form v8.                                                        | 🌐 8️⃣ 🛡️       |             |     | 💡  |
| [no-reset-in-submit-handler](docs/rules/no-reset-in-submit-handler.md)                                 | disallow calling reset() directly inside handleSubmit()'s onValid callback.                                                           | 🌐             | 🔒 🛡️       |     |     |
| [no-set-value-whole-field-array](docs/rules/no-set-value-whole-field-array.md)                         | disallow calling setValue() on a whole field array managed by useFieldArray() and prefer replace().                                   | 🌐             |             |     |     |
| [no-should-unregister-in-field-array](docs/rules/no-should-unregister-in-field-array.md)               | disallow shouldUnregister: true on Controller/useController within a useFieldArray.                                                   | 🌐             | 🔒 🛡️       |     |     |
| [no-stacked-usefieldarray-actions](docs/rules/no-stacked-usefieldarray-actions.md)                     | disallow consecutive actions on the same field array.                                                                                 | 🌐             | 🔒 🛡️       |     |     |
| [no-unawaited-trigger](docs/rules/no-unawaited-trigger.md)                                             | disallow using the Promise returned by trigger() directly as a boolean condition.                                                     | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     | 💡  |
| [no-undefined-controller-default-value](docs/rules/no-undefined-controller-default-value.md)           | disallow explicit undefined Controller defaults.                                                                                      | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-undefined-controller-on-change](docs/rules/no-undefined-controller-on-change.md)                   | require a defined value for Controller field.onChange().                                                                              | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-undefined-set-value](docs/rules/no-undefined-set-value.md)                                         | require a defined value argument for setValue().                                                                                      | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-unstable-method-in-deps](docs/rules/no-unstable-method-in-deps.md)                                 | disallow unstable React Hook Form v8 methods in React hook dependency arrays.                                                         | 🌐 8️⃣ 🛡️       |             |     |     |
| [no-unsubscribed-subscribe](docs/rules/no-unsubscribed-subscribe.md)                                   | require returning or capturing the unsubscribe function from subscribe() inside effects.                                              | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     | 💡  |
| [no-unsupported-controller-rules](docs/rules/no-unsupported-controller-rules.md)                       | disallow unsupported register transform and disabled options inside Controller rules.                                                 | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     |     |
| [no-watch-in-event-handler](docs/rules/no-watch-in-event-handler.md)                                   | disallow calling watch() to read values inside event handlers, handleSubmit callbacks, or effects.                                    | 🌐             |             |     | 💡  |
| [prefer-useformstate-over-formstate-context](docs/rules/prefer-useformstate-over-formstate-context.md) | require useFormState() for context form-state subscriptions.                                                                          | 🌐             | 🔒 🛡️       |     |     |
| [usefieldarray-require-field-id-key](docs/rules/usefieldarray-require-field-id-key.md)                 | require the generated field-array identifier as each row's key.                                                                       | 🌐 ✅ 8️⃣ 🔒 🛡️ |             |     | 💡  |

<!-- end auto-generated rules list -->

Every rule has its own documentation page under [docs/rules](docs/rules).

See [docs/configs.md](docs/configs.md) for exact preset membership across `recommended`, `strict`, `recommendedV8`, `strictV8`, and `all`.

## Installation

```sh
npm install --save-dev eslint eslint-plugin-better-react-hook-form
# or
pnpm add -D eslint eslint-plugin-better-react-hook-form
```

| Dependency      | Supported versions                   |
| :-------------- | :----------------------------------- |
| Node.js         | `^22.18.0 \|\| >=24.0.0`             |
| ESLint          | `^10.0.0`                            |
| React Hook Form | `>=7.55.0 <8 \|\| >=8.0.0-beta.0 <9` |

React Hook Form is an optional peer dependency: shared ESLint config packages do not need to install it. The rules inspect source code without loading React Hook Form at runtime. The plugin targets ESLint 10+ flat config only and has zero runtime dependencies. Use `flatConfigs.recommendedV8` (or set `settings["better-react-hook-form"].reactHookFormVersion` to `"8"`) for React Hook Form v8 projects.

## Flat Config

For ESLint 10:

```js
// eslint.config.mjs
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default [
  ...betterReactHookForm.flatConfigs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
];
```

Use `flatConfigs.strict` for additional warnings or `flatConfigs.all` to evaluate every rule. Flat presets are arrays. Configure file matching and your project's parser explicitly; the example above includes `.jsx` files and enables JSX parsing in JavaScript.

### CommonJS

The default export is also available to CommonJS consumers:

```cjs
// eslint.config.cjs
const betterReactHookForm =
  require("eslint-plugin-better-react-hook-form").default;

module.exports = [
  ...betterReactHookForm.flatConfigs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
];
```

## React Hook Form v8

For React Hook Form v8 projects, use `flatConfigs.recommendedV8` (or `flatConfigs.strictV8` to also enable `strict`'s subscription, lifecycle, and sequencing warnings). Both enable the three v8 migration rules, escalate `no-deprecated-watch-callback` to an error, and set `settings["better-react-hook-form"].reactHookFormVersion` to `"8"` so `usefieldarray-require-field-id-key` expects `field.key` and `no-empty-usefieldarray-action` allows primitive `null`/`undefined` payloads:

```js
// eslint.config.mjs
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default [
  ...betterReactHookForm.flatConfigs.recommendedV8,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
];
```

## TypeScript Projects

JavaScript consumers do not need a TypeScript parser. If you lint TypeScript or TSX, install `typescript` and `typescript-eslint` as development dependencies and compose their configuration with this plugin:

```js
import tseslint from "typescript-eslint";
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default [
  ...tseslint.configs.recommended,
  ...betterReactHookForm.flatConfigs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
];
```

No rule requires type-aware linting. TypeScript consumers need TypeScript 5.3 or later.

## Config Presets

| Preset          | Intended use                                          | Notes                                                                                                                                                                 |
| :-------------- | :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recommended`   | Good default for RHF v7 codebases                     | 15 correctness errors plus warnings for deprecated `watch(callback)` and nested `FormProvider`.                                                                       |
| `strict`        | Broader subscription, lifecycle, and sequencing rules | Includes `recommended` plus 6 warnings for bare `watch()`, conditional `formState` reads, `reset()` in submit handlers, `shouldUnregister` in field arrays, and more. |
| `recommendedV8` | Default for React Hook Form v8 codebases              | Sets `reactHookFormVersion: "8"`, adds the 3 v8 migration rules as errors, and escalates `no-deprecated-watch-callback` to an error.                                  |
| `strictV8`      | Strict preset for React Hook Form v8 codebases        | Combines `recommendedV8` with `strict`'s 6 subscription, lifecycle, and sequencing warnings.                                                                          |
| `all`           | Evaluating every rule, or opting into new rules early | Enables every rule as an error. New rules can join it in minor releases.                                                                                              |

See [docs/configs.md](docs/configs.md) for exact preset membership. The default export is the plugin; named `rules`, `configs`, `flatConfigs`, and configuration types are also available. Both `configs` and `flatConfigs` expose the flat-config arrays.

## Individual Rules

To enable rules one by one, register the plugin and configure the rules you want:

```js
import betterReactHookForm from "eslint-plugin-better-react-hook-form";

export default [
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: {
      "better-react-hook-form": betterReactHookForm,
    },
    rules: {
      "better-react-hook-form/no-double-register": "error",
      "better-react-hook-form/no-register-bracket-syntax": "warn",
    },
  },
];
```

To override a preset, place your `rules` configuration after the preset. Set a rule to `"off"` to disable it.

## Examples

Working example setups live in this repository:

- [examples/flat](examples/flat): JavaScript with the recommended flat preset.
- [examples/typescript](examples/typescript): TypeScript and TSX configuration.
- [examples/v8](examples/v8): React Hook Form v8 configuration using `recommendedV8`.

Each setup includes valid and intentionally invalid fixtures. The [shared rule cases](examples/rule-cases.json) exercise every rule through all three presets. See [Configuration Recipes and Troubleshooting](docs/recipes.md) for Next.js, Vite, monorepo, `createFormControl()`, and React Compiler setups.

## Custom Import Sources and Wrapper Hooks

If your codebase re-exports React Hook Form APIs from an internal package or wraps hooks like `useForm` in custom helpers, configure them once via `settings["better-react-hook-form"]`:

```js
{
  settings: {
    "better-react-hook-form": {
      importSources: ["@acme/forms"],
      customHooks: {
        useForm: ["useAppForm"],
        useFieldArray: ["useAppFieldArray"],
      },
    },
  },
}
```

Supported `customHooks` targets are `useForm`, `useFormContext`, `useController`, `useFieldArray`, `useFormState`, `useWatch`, and `createFormControl`.

## Supported Patterns and Limitations

Rules resolve named imports, namespace imports, lexical scopes, and immutable local aliases. Unrelated identifiers and shadowed bindings are ignored. Analysis is local to a file: unconfigured custom hook wrappers, values imported from other files, unknown spreads, and arbitrary runtime control flow may not be provable. These cases are skipped rather than guessed.

Assignments through local member/destructuring aliases and direct global `Object`/`Reflect` mutation calls stop value tracking. Literal custom prototypes make option values uncertain. Mutations hidden inside custom functions, containers, or aliased mutation helpers are not modeled.

Only unambiguous literal bracket-path conversions receive automatic fixes. Changing subscriptions, default values, field keys, or transforms requires a developer's decision, so those rules do not auto-rewrite code.

`watch()` and direct `formState` reads are valid APIs. With React Compiler, follow RHF's [watch guidance](https://react-hook-form.com/docs/useform/watch): use `useWatch` or opt out of compilation with `"use no memo"` where appropriate. Read the state you need during render to establish subscriptions; destructuring is useful but is not universally required.

The plugin targets documented API mistakes, not temporary library bugs. The [rule rationale and roadmap](docs/rule-audit.md) explains rule decisions, upstream evidence, and future improvements.

## Versioning

Version 2 requires ESLint 10+ flat config, drops legacy `.eslintrc` presets and `@types/eslint` (making the package zero-dependency), promotes proven v1 correctness and lifecycle rules into `recommended` and `strict`, and adds React Hook Form v8 support via `recommendedV8` and `settings["better-react-hook-form"].reactHookFormVersion`. Changes to existing preset membership or severity, removed APIs, and dropped supported runtime versions require a major release. Minor releases can add opt-in rules and expand `all`; pin your configuration to individual rules if you need its enabled rule set to stay fixed. Fixes can refine diagnostics and autofixes within an existing rule's documented scope.

## Contributing

Contributor setup, checks, and rule authoring live in [CONTRIBUTING.md](CONTRIBUTING.md). See [Git conventions](CONTRIBUTING.md#git-conventions) for branch names, Conventional Commits, PR titles, and releases.

Report reproducible bugs through [GitHub Issues](https://github.com/nimaebra/eslint-plugin-better-react-hook-form/issues). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). This is an independent community plugin, not an official React Hook Form project.
