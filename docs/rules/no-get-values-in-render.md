# better-react-hook-form/no-get-values-in-render

📝 Disallow calling getValues() during render where it does not subscribe to form updates.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

`getValues()` reads the current form snapshot without subscribing the component to re-renders. Calling it directly during component render can display stale values after user input or programmatic updates. Use `watch()` or `useWatch()` for reactive render values, or move `getValues()` into an event handler or effect.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { getValues } = useForm();
  return <div>{getValues("email")}</div>;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { watch } = useForm();
  return <div>{watch("email")}</div>;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { getValues } = useForm();
  return <button onClick={() => console.log(getValues("email"))}>Read</button>;
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, `recommendedV8`, and `strictV8`). Reports `getValues()` calls whose nearest enclosing function directly returns JSX (including block bodies and concise arrow returns). Calls inside event handlers, `useEffect()`, `useMemo()`, `useCallback()`, `useState()` initializers, `handleSubmit()` callbacks, non-JSX helper functions, and module scope are skipped. No automatic fix is provided because switching to `watch()`/`useWatch()` or moving the read into a handler changes subscription behavior.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF getValues](https://react-hook-form.com/docs/useform/getvalues)
- [RHF watch](https://react-hook-form.com/docs/useform/watch)
- [RHF useWatch](https://react-hook-form.com/docs/usewatch)
