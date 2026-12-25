# better-react-hook-form/no-set-value-whole-field-array

📝 Disallow calling setValue() on a whole field array managed by useFieldArray() and prefer replace().

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

When a field array is managed by `useFieldArray()`, replacing the entire array via `setValue("items", nextItems)` bypasses `useFieldArray`'s dedicated `replace()` method and can lead to inconsistent row keys or stale field state. Use `replace(nextItems)` from `useFieldArray()` when replacing a whole field array.

## Rule details

Incorrect:

```tsx
import { useFieldArray, useForm } from "react-hook-form";

function Items() {
  const { control, setValue } = useForm();
  useFieldArray({ control, name: "items" });
  return <button onClick={() => setValue("items", [])}>Clear</button>;
}
```

Correct:

```tsx
import { useFieldArray, useForm } from "react-hook-form";

function Items() {
  const { control } = useForm();
  const { replace } = useFieldArray({ control, name: "items" });
  return <button onClick={() => replace([])}>Clear</button>;
}
```

Valid edge case:

```tsx
import { useFieldArray, useForm } from "react-hook-form";

function Items() {
  const { control, setValue } = useForm();
  useFieldArray({ control, name: "items" });
  return (
    <button onClick={() => setValue("items.0.name", "Ada")}>Rename</button>
  );
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, and `recommendedV8`). Reports `setValue()` calls whose static first argument matches a `useFieldArray()` name in the same or an enclosing scope with the same proven `control` (or omitted/`undefined` `control` paired with `useFormContext()`). Indexed updates (`items.0.name`), dynamic names, spread options, unknown controls, and ordinary array fields not managed by `useFieldArray()` are skipped. No automatic fix is provided because `replace()` changes remount behavior and has no direct equivalent for `setValue()` options.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF setValue](https://react-hook-form.com/docs/useform/setvalue)
- [RHF useFieldArray](https://react-hook-form.com/docs/usefieldarray)
