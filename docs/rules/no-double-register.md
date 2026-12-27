# better-react-hook-form/no-double-register

📝 Disallow register() and Controller field props on the same element.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

A Controller field already owns registration. Spreading register() on the same element can replace its handlers or ref.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useController, useForm } from "react-hook-form";

const { control, register } = useForm({ defaultValues: { email: "" } });
const { field } = useController({ control, name: "email" });
const input = <input {...field} {...register("email")} />;
```

Correct:

```tsx
import { useController, useForm } from "react-hook-form";

const { control } = useForm({ defaultValues: { email: "" } });
const { field } = useController({ control, name: "email" });
const input = <input {...field} />;
```

Valid edge case:

```tsx
import { useController, useForm } from "react-hook-form";

const { control, register } = useForm({ defaultValues: { email: "" } });
const { field } = useController({ control, name: "email" });
const primary = <input {...field} />;
const secondary = <input {...register("backupEmail")} />;
```

## Limitations and fixes

Checks proven full `field` and `register()` spreads (including stable local aliases and `createFormControl` calls) on the same element, including effective `Controller` render parameters, as well as multiple `register()` spreads on one element. Mutated `register()` aliases, render props overwritten by later props or unknown spreads, partial props, and custom wrappers are skipped. No automatic fix chooses which registration to retain.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF controller](https://react-hook-form.com/docs/usecontroller/controller)
