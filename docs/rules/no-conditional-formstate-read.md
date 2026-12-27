# better-react-hook-form/no-conditional-formstate-read

📝 Disallow reading formState proxy properties only inside conditional branches without an unconditional render read.

💼⚠️ This rule is enabled in the 🌐 `all` config. This rule _warns_ in the following configs: 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

`formState` is wrapped in a Proxy that tracks subscriptions during render. If a property such as `isValid` is only read on the right-hand side of `||` / `&&` or inside a conditional branch, short-circuiting prevents subscription on the initial render and the component can stop re-rendering when that slice changes.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function SubmitButton() {
  const { formState } = useForm();
  return <button disabled={!formState.isDirty || !formState.isValid} />;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function SubmitButton() {
  const {
    formState: { isDirty, isValid },
  } = useForm();
  return <button disabled={!isDirty || !isValid} />;
}
```

Valid edge case:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form() {
  const { formState, reset } = useForm();
  useEffect(() => {
    if (formState.isSubmitSuccessful) reset();
  }, [formState.isSubmitSuccessful, reset]);
  return null;
}
```

## Limitations and fixes

Checks proxy-subscribed `formState` slices from `useForm`, `useFormContext`, `useController`, and `useFormState`. Direct unconditional reads (with or without destructuring) are valid, as are conditional reads that also have an unconditional read in the same function (including `useEffect` dependency arrays). Reads solely inside nested callbacks are skipped. No automatic fix moves reads or rewrites destructuring.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF formState](https://react-hook-form.com/docs/useform/formstate)
