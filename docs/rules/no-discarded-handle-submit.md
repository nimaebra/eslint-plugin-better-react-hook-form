# better-react-hook-form/no-discarded-handle-submit

📝 Disallow discarding the handler returned by handleSubmit().

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

Calling `handleSubmit(onValid)` returns an event handler function rather than running validation or submitting the form directly. Discarding that returned handler leaves the form silently doing nothing on submit.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: (values: Record<string, unknown>) => void }) {
  const { handleSubmit } = useForm();
  return (
    <form
      onSubmit={() => {
        handleSubmit(save);
      }}
    />
  );
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: (values: Record<string, unknown>) => void }) {
  const { handleSubmit } = useForm();
  return <form onSubmit={handleSubmit(save)} />;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: (values: Record<string, unknown>) => void }) {
  const { handleSubmit } = useForm();
  return <form onSubmit={(event) => handleSubmit(save)(event)} />;
}
```

## Limitations and fixes

Resolves `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`). Reports standalone expression-statement calls to `handleSubmit()` and inline arrow/function wrappers that return `handleSubmit()` directly to a native `<form onSubmit={...}>`. Capitalized custom components, overwritten `onSubmit` attributes, assigned or passed handlers, and mutated/shadowed methods are skipped. No automatic fix is offered because event forwarding and Promise handling belong to the caller.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF handleSubmit](https://react-hook-form.com/docs/useform/handlesubmit)
- [React form onSubmit](https://react.dev/reference/react-dom/components/form)
