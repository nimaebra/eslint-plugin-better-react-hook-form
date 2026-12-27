---
"eslint-plugin-better-react-hook-form": minor
---

Add `strictV8` preset, custom `importSources` and `customHooks` settings, five new opt-in rules (39 total), and safe editor suggestions on five existing rules while keeping `recommended`, `strict`, and `recommendedV8` unchanged:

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
