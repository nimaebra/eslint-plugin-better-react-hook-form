# better-react-hook-form/no-unsupported-controller-rules

📝 Disallow unsupported register transform and disabled options inside Controller rules.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

React Hook Form's `UseControllerProps["rules"]` type omits `valueAsNumber`, `valueAsDate`, `setValueAs`, and `disabled`. Handle value conversions inside `field.onChange`, and pass `disabled` as a top-level prop on `<Controller>` or `useController()`.

## Rule details

Incorrect:

```tsx
import { Controller } from "react-hook-form";

const field = (
  <Controller
    name="age"
    rules={{ valueAsNumber: true }}
    render={({ field: input }) => <input {...input} />}
  />
);
```

Correct:

```tsx
import { Controller } from "react-hook-form";

const field = (
  <Controller
    name="age"
    rules={{ required: true }}
    render={({ field: input }) => (
      <input
        {...input}
        onChange={(event) => input.onChange(Number(event.target.value))}
      />
    )}
  />
);
```

Valid edge case:

```tsx
import { Controller } from "react-hook-form";

const field = (
  <Controller
    name="age"
    disabled
    rules={{ required: true }}
    render={({ field: input }) => <input {...input} />}
  />
);
```

## Limitations and fixes

Checks `valueAsNumber`, `valueAsDate`, `setValueAs`, and `disabled` inside `rules` on imported `Controller` and `useController`. Explicit `undefined`, unknown later spreads, and top-level `disabled` are allowed. No automatic fix rewrites event handlers or component contracts.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF Controller](https://react-hook-form.com/docs/usecontroller/controller)
- [RHF useController types](https://github.com/react-hook-form/react-hook-form/blob/v7.93.0/src/types/controller.ts)
