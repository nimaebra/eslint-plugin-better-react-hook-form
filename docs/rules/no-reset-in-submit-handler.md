# better-react-hook-form/no-reset-in-submit-handler

📝 Disallow calling reset() directly inside handleSubmit()'s onValid callback.

💼⚠️ This rule is enabled in the 🌐 `all` config. This rule _warns_ in the following configs: 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

Official React Hook Form documentation advises against calling `reset()` inside `handleSubmit()`'s `onValid` callback because `handleSubmit` updates `isSubmitted`, `isSubmitSuccessful`, and `submitCount` after the callback finishes. Reset inside a `useEffect` when `formState.isSubmitSuccessful` becomes true, or call `resetDefaultValues()` (`>=7.77.0`) when advancing the dirty baseline without clearing inputs.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: (data: Record<string, unknown>) => void }) {
  const { handleSubmit, reset } = useForm();
  return (
    <form
      onSubmit={handleSubmit((data) => {
        save(data);
        reset();
      })}
    />
  );
}
```

Correct:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form({ save }: { save: (data: Record<string, unknown>) => void }) {
  const { handleSubmit, reset, formState } = useForm();
  useEffect(() => {
    if (formState.isSubmitSuccessful) reset();
  }, [formState.isSubmitSuccessful, reset]);
  return <form onSubmit={handleSubmit(save)} />;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: (data: Record<string, unknown>) => void }) {
  const { handleSubmit, resetDefaultValues } = useForm();
  return (
    <form
      onSubmit={handleSubmit((data) => {
        save(data);
        resetDefaultValues(data);
      })}
    />
  );
}
```

## Limitations and fixes

Checks direct `reset()` calls on the same form instance inside `handleSubmit`'s first callback argument (inline or locally referenced). Calls in `onInvalid`, in nested closures, on different form instances, and `resetDefaultValues()` (`>=7.77.0`) are allowed. No automatic fix moves reset logic into an effect.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF reset](https://react-hook-form.com/docs/useform/reset)
- [RHF resetDefaultValues](https://react-hook-form.com/docs/useform/resetdefaultvalues)
