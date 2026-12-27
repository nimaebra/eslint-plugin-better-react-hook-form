# better-react-hook-form/no-controller-prop-override

📝 Disallow passing name, value, onChange, onBlur, or ref alongside Controller/useController {...field} spreads on the same JSX element.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

Spreading `{...field}` from `<Controller>` or `useController()` supplies `name`, `value`, `onChange`, `onBlur`, and `ref`. Passing any of those props separately on the same element either silently overrides React Hook Form's wiring (when placed after the spread) or gets overwritten by the spread (when placed before it).

## Rule details

Incorrect:

```tsx
import { Controller } from "react-hook-form";

function Form() {
  return (
    <Controller
      name="email"
      render={({ field }) => <input {...field} onChange={() => {}} />}
    />
  );
}
```

Correct:

```tsx
import { Controller } from "react-hook-form";

function Form() {
  return (
    <Controller
      name="email"
      render={({ field: { onChange, ...rest } }) => (
        <input
          {...rest}
          onChange={(event) => {
            onChange(event);
          }}
        />
      )}
    />
  );
}
```

Valid edge case:

```tsx
import { Controller } from "react-hook-form";

function Form() {
  return (
    <Controller
      name="email"
      render={({ field }) => <input {...field} value={field.value ?? ""} />}
    />
  );
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, `recommendedV8`, and `strictV8`). Reports `name`, `value`, `onChange`, `onBlur`, or `ref` combined with a proven `Controller` or `useController` `{...field}` spread on the same JSX element. Destructured rest patterns (`const { onChange, ...rest } = field`) and post-spread `value`, `onChange`, `onBlur`, or `ref` props that reference `field.<prop>` from the same `Controller`/`useController` instance are skipped. No automatic fix is provided because composing handlers or choosing the intended prop requires developer intent.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF Controller](https://react-hook-form.com/docs/usecontroller/controller)
- [RHF useController](https://react-hook-form.com/docs/usecontroller)
