# better-react-hook-form/no-bare-use-watch

📝 Disallow unscoped useWatch() calls that subscribe the component to all form changes.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

Calling `useWatch()` without a `name` option subscribes the component to every field change in the form, which can cause unnecessary re-renders in large forms. Pass `name` to subscribe only to the field or fields you need.

## Rule details

Incorrect:

```tsx
import { useWatch } from "react-hook-form";

function Summary() {
  const values = useWatch();
  return <pre>{JSON.stringify(values)}</pre>;
}
```

Correct:

```tsx
import { useWatch } from "react-hook-form";

function Summary() {
  const email = useWatch({ name: "email" });
  return <span>{email}</span>;
}
```

Valid edge case:

```tsx
import { useWatch } from "react-hook-form";

function Summary({ options }: { options: { name: string } }) {
  const value = useWatch(options);
  return <span>{String(value)}</span>;
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, `recommendedV8`, and `strictV8`). Reports `useWatch()` calls with no arguments, an `undefined` first argument, or an options object where `name` is provably omitted or `undefined`. Spread arguments, unknown options spreads, and dynamic option objects are skipped. No automatic fix is provided because selecting the watched field name(s) requires developer intent.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF useWatch](https://react-hook-form.com/docs/usewatch)
