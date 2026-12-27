# better-react-hook-form/no-watch-in-event-handler

📝 Disallow calling watch() to read values inside event handlers, handleSubmit callbacks, or effects.

💼 This rule is enabled in the 🌐 `all` config.

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

Calling `watch()` subscribes the enclosing component to re-render when the watched field changes. Inside event handlers, `handleSubmit()` callbacks, or effects, reading the current snapshot imperatively with `getValues()` (or using `handleSubmit`'s `data` argument) avoids creating unintended subscriptions.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();
  return <button onClick={() => console.log(watch("email"))}>Log</button>;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { getValues } = useForm();
  return <button onClick={() => console.log(getValues("email"))}>Log</button>;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch, handleSubmit } = useForm();
  const email = watch("email");
  return (
    <form onSubmit={handleSubmit((data) => console.log(data.email))}>
      <span>{email}</span>
    </form>
  );
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, and `recommendedV8`). Flags value-reading `watch()` calls inside direct JSX event handler attributes (`on[A-Z]*`), `handleSubmit(onValid, onInvalid)` callbacks, and React effect hooks (`useEffect`, `useLayoutEffect`, `useInsertionEffect`). The deprecated `watch(callback)` overload is skipped (covered by `no-deprecated-watch-callback`). Render-time `watch()` calls, JSX render props, and indirect helper functions are skipped. No automatic fix is provided because changing subscription behavior requires developer review. Offers an editor suggestion to replace `watch()` with `getValues()` for non-computed member calls (`form.watch(...)`) or when `getValues` is already bound in scope from the same form instance.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF watch](https://react-hook-form.com/docs/useform/watch)
- [RHF getValues](https://react-hook-form.com/docs/useform/getvalues)
