# better-react-hook-form/no-register-rules-with-resolver

📝 Disallow field-level validation rules when a resolver is active on the same form.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

When a schema `resolver` is configured on `useForm()` or `createFormControl()` without `progressive: true`, field-level validation rules (`required`, `min`, `max`, `minLength`, `maxLength`, `pattern`, `validate`) are bypassed during validation.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { register } = useForm({ resolver: myResolver });
  return <input {...register("name", { required: true })} />;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { register } = useForm({ resolver: myResolver });
  return <input {...register("name")} />;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { register } = useForm({ resolver: myResolver, progressive: true });
  return <input {...register("name", { required: true })} />;
}
```

## Limitations and fixes

Checks `register()` and `Controller`/`useController` calls bound to the same `useForm()` or `createFormControl()` instance with a statically defined `resolver` and without `progressive: true` (or unknown `progressive`). Non-validation options such as `valueAsNumber`, `valueAsDate`, `setValueAs`, `disabled`, and `deps` are allowed. No automatic fix removes validation rules that may belong in your schema.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF useForm resolver](https://react-hook-form.com/docs/useform)
- [RHF register](https://react-hook-form.com/docs/useform/register)
