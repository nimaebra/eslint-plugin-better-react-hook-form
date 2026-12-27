# better-react-hook-form/no-conflicting-value-transforms

📝 Disallow conflicting register value transforms.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

register applies one value conversion; setValueAs is ignored when valueAsNumber or valueAsDate is enabled.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useForm } from "react-hook-form";

const { register } = useForm();
register("age", { valueAsNumber: true, setValueAs: (value) => Number(value) });
```

Correct:

```tsx
import { useForm } from "react-hook-form";

const { register } = useForm();
register("age", {
  setValueAs: (value) => (value === "" ? undefined : Number(value)),
});
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

const { register } = useForm();
register("age", { valueAsNumber: false, setValueAs: Number });
```

## Limitations and fixes

Reports both built-in transforms set to literal `true`, or a built-in enabled alongside a locally proven custom function (including unshadowed `Number`, `String`, `Boolean`, `BigInt`, `parseInt`, `parseFloat`, `useCallback`, and `.bind`). Resolves `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`), immutable options, and known spreads in property order. Unknown effective values, imported function implementations, and overwritten properties are skipped. No fix chooses your intended conversion.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF register](https://react-hook-form.com/docs/useform/register)
