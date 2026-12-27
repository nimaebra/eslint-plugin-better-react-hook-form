# better-react-hook-form/no-deprecated-watch-callback

📝 Disallow the deprecated watch(callback) overload and prefer subscribe().

💼⚠️ This rule is enabled in the following configs: 🌐 `all`, 8️⃣ `recommendedV8`, 🛡️ `strictV8`. This rule _warns_ in the following configs: ✅ `recommended`, 🔒 `strict`.

<!-- end auto-generated rule header -->

Use `subscribe` to observe changes without triggering a render. The callback overload of `watch` is deprecated. Continue using `watch(name)`, `watch(names)`, or `watch()` when rendering from watched values.

## Rule details

Incorrect:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();

  useEffect(() => {
    const { unsubscribe } = watch((values) => console.log(values));
    return unsubscribe;
  }, [watch]);

  return null;
}
```

Correct:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form() {
  const { subscribe } = useForm();

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => console.log(values),
      }),
    [subscribe],
  );

  return null;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();
  return watch(["firstName", "lastName"]);
}
```

## Limitations and fixes

Reports `watch(callback)` on `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`) when the callback is an inline function, locally declared function, `useCallback`, or `.bind` wrapper. Imported callbacks with unknown values are skipped. `subscribe()` arrived in React Hook Form `7.55.0`, and `watch(callback)` is removed in v8. This rule warns in `recommended` and `strict` (v7) and is escalated to an error in `recommendedV8` (v8). Migration changes arguments and the cleanup return shape; there is no automatic fix.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF watch](https://react-hook-form.com/docs/useform/watch)
- [RHF subscribe](https://react-hook-form.com/docs/useform/subscribe)
