# better-react-hook-form/no-bare-watch

📝 Disallow unscoped watch() calls that subscribe the component to all form changes.

💼⚠️ This rule is enabled in the 🌐 `all` config. This rule _warns_ in the following configs: 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

Calling `watch()` with no field name subscribes the entire enclosing component to every field change in the form. Narrowing subscriptions with field names or `useWatch()` avoids unnecessary re-renders, especially when using React Compiler.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();
  const values = watch();
  return <pre>{JSON.stringify(values)}</pre>;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();
  const email = watch("email");
  return <pre>{email}</pre>;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();
  const summary = watch(["email", "name"]);
  return <pre>{summary.join(", ")}</pre>;
}
```

## Limitations and fixes

Optional performance rule (opt-in and enabled in `all`; disabled in `recommended` and `strict`). Reports `watch()` with no arguments or proven `undefined` on `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`). Spread arguments, named watches, callback watches (handled by `no-deprecated-watch-callback`), and `useWatch()` are skipped. No automatic fix selects which fields to watch.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF watch](https://react-hook-form.com/docs/useform/watch)
- [RHF useWatch](https://react-hook-form.com/docs/usewatch)
