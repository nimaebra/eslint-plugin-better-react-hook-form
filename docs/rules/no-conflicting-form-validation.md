# better-react-hook-form/no-conflicting-form-validation

📝 Disallow combining resolver and form-level validate in useForm() or createFormControl().

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

React Hook Form `>=7.72.0` introduced form-level `validate` on `useForm()` and `createFormControl()`. When `resolver` is also provided on the same options object, the resolver validation branch bypasses the form-level `validate` callback.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

const form = useForm({
  resolver: myResolver,
  validate: (values) => (values.name ? true : { name: "Required" }),
});
```

Correct:

```tsx
import { useForm } from "react-hook-form";

const form = useForm({
  resolver: myResolver,
});
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

const form = useForm({
  resolver: undefined,
  validate: (values) => (values.name ? true : { name: "Required" }),
});
```

## Limitations and fixes

Reports when both `resolver` and `validate` are statically known, present, and not `undefined`, `null`, or `false` on the same `useForm()` or `createFormControl()` options object. Unknown spreads and dynamic option objects are skipped. Choosing between schema validation and custom validation requires developer intent, so no autofix is offered.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF useForm](https://react-hook-form.com/docs/useform)
