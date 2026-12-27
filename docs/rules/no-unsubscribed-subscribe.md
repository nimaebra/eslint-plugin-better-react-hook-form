# better-react-hook-form/no-unsubscribed-subscribe

📝 Require returning or capturing the unsubscribe function from subscribe() inside effects.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

`subscribe()` (available in React Hook Form `>=7.55.0`) registers a listener and returns an unsubscribe function. Calling it as a bare statement inside a React effect discards that handle, causing duplicate callbacks under Strict Mode or re-runs.

## Rule details

Incorrect:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form() {
  const { subscribe } = useForm();
  useEffect(() => {
    subscribe({
      formState: { values: true },
      callback: ({ values }) => console.log(values),
    });
  }, [subscribe]);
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
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form() {
  const { subscribe } = useForm();
  useEffect(() => {
    const unsubscribe = subscribe({
      formState: { values: true },
      callback: ({ values }) => console.log(values),
    });
    return () => unsubscribe();
  }, [subscribe]);
  return null;
}
```

## Limitations and fixes

Resolves `subscribe()` from `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`) inside direct callbacks of React `useEffect`, `useLayoutEffect`, and `useInsertionEffect`. Returning the cleanup function, assigning it to a variable, or passing it to a cleanup helper is allowed. Indirect effect wrappers, nested callbacks, and shadowed/mutated methods are skipped. No automatic fix changes subscription ownership. Offers an editor suggestion to prepend `return ` when the call is the last statement of the effect callback and the block contains no other `return` statements.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF subscribe](https://react-hook-form.com/docs/useform/subscribe)
- [React useEffect cleanup](https://react.dev/reference/react/useEffect)
