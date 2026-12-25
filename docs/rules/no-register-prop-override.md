# better-react-hook-form/no-register-prop-override

📝 Disallow passing name, onChange, onBlur, or ref alongside {...register()} on the same JSX element.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

Spreading `{...register("field")}` onto an input supplies `name`, `onChange`, `onBlur`, and `ref`. Passing any of those props separately on the same element either silently overwrites React Hook Form's handler/ref (when placed after the spread) or gets overwritten by the spread (when placed before it).

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { register } = useForm();
  return <input {...register("email")} onChange={() => console.log("edit")} />;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { register } = useForm();
  return (
    <input
      {...register("email", {
        onChange: () => console.log("edit"),
      })}
    />
  );
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form({
  localRef,
}: {
  localRef: { current: HTMLInputElement | null };
}) {
  const { register } = useForm();
  const { ref, ...rest } = register("email");
  return (
    <input
      {...rest}
      ref={(el) => {
        ref(el);
        localRef.current = el;
      }}
    />
  );
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, and `recommendedV8`). Reports inline `{...register()}` spreads and stable whole-object aliases (`const reg = register("email")`) combined with `name`, `onChange`, `onBlur`, or `ref` on the same JSX element. Destructured rest patterns (`const { ref, ...rest } = register("email")`) and overriding `onChange`/`onBlur`/`ref` handlers that reference `reg.onChange`/`reg.onBlur`/`reg.ref` are skipped. No automatic fix is provided because composing handlers or choosing the intended prop requires developer intent.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF register](https://react-hook-form.com/docs/useform/register)
- [RHF how to share ref usage](https://react-hook-form.com/faqs#Howtosharerefusage)
