# better-react-hook-form/no-empty-usefieldarray-action

📝 Require non-empty row values for useFieldArray actions.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

Provide row data when appending, prepending, inserting, or updating a v7 field array.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useFieldArray } from "react-hook-form";

const { append } = useFieldArray({ name: "users" });
append({});
```

Correct:

```tsx
import { useFieldArray } from "react-hook-form";

const array = useFieldArray({ name: "users" });
array.append({ name: "Ada" });
```

Valid edge case:

```tsx
import { useFieldArray } from "react-hook-form";

const { replace } = useFieldArray({ name: "users" });
replace([]);
```

## Limitations and fixes

Applies to `append`, `prepend`, `insert`, `update`, and `replace`. Reports missing payloads, explicit `undefined`/`null` (in v7), empty row objects (including `{ ...{} }`), sparse array holes (`[,]`), and literal arrays containing empty rows. Supports member calls and immutable aliases. Empty `replace([])` / batch arrays and unknown payload shapes or spreads (`{ ...row }`) are allowed. When `settings["better-react-hook-form"].reactHookFormVersion` is `"8"` (or when using `flatConfigs.recommendedV8`), explicit `null` and `undefined` primitive payloads are allowed because RHF v8 wraps primitive field-array rows as `{ value, key }`; missing payloads, empty objects (`{}`), and sparse array holes remain invalid.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF usefieldarray](https://react-hook-form.com/docs/usefieldarray)
