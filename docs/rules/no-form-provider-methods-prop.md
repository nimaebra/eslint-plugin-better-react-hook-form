# better-react-hook-form/no-form-provider-methods-prop

📝 Disallow passing a whole useForm() or useFormContext() object as a named prop on FormProvider.

💼 This rule is enabled in the 🌐 `all` config.

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

`<FormProvider>` expects the methods returned by `useForm()` (or `useFormContext()`) to be spread as props (`<FormProvider {...methods}>`), not passed under a named prop such as `methods={methods}`, `form={methods}`, or `value={methods}`. Passing them as a named prop leaves all `useFormContext()` consumers reading `undefined` properties.

## Rule details

Incorrect:

```tsx
import { FormProvider, useForm } from "react-hook-form";

function Form() {
  const methods = useForm();
  return (
    <FormProvider methods={methods}>
      <form />
    </FormProvider>
  );
}
```

Correct:

```tsx
import { FormProvider, useForm } from "react-hook-form";

function Form() {
  const methods = useForm();
  return (
    <FormProvider {...methods}>
      <form />
    </FormProvider>
  );
}
```

Valid edge case:

```tsx
import { FormProvider, useForm } from "react-hook-form";

function Form() {
  const { control } = useForm();
  return (
    <FormProvider control={control}>
      <form />
    </FormProvider>
  );
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, and `recommendedV8`). Flags any named JSX prop on React Hook Form's `FormProvider` whose expression resolves to a whole `useForm()` or `useFormContext()` return object. Individual method props (such as `control={control}`), shadowed `FormProvider` components, and non-RHF objects are skipped. Provides an editor suggestion to convert the prop to `{...expr}`.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF FormProvider](https://react-hook-form.com/docs/formprovider)
- [RHF useFormContext](https://react-hook-form.com/docs/useformcontext)
