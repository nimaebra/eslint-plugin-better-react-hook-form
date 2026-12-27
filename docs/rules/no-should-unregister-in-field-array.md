# better-react-hook-form/no-should-unregister-in-field-array

📝 Disallow shouldUnregister: true on Controller/useController within a useFieldArray.

💼⚠️ This rule is enabled in the 🌐 `all` config. This rule _warns_ in the following configs: 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

React Hook Form's documentation advises avoiding `shouldUnregister: true` on `Controller` / `useController` used with `useFieldArray` because row reordering or remounting invokes unregister and can wipe row values.

## Rule details

Incorrect:

```tsx
import { Controller, useFieldArray } from "react-hook-form";

function Items() {
  const { fields } = useFieldArray({ name: "items" });
  return fields.map((field, index) => (
    <Controller
      key={field.id}
      name={`items.${index}.name`}
      shouldUnregister
      render={({ field: input }) => <input {...input} />}
    />
  ));
}
```

Correct:

```tsx
import { Controller, useFieldArray } from "react-hook-form";

function Items() {
  const { fields } = useFieldArray({ name: "items" });
  return fields.map((field, index) => (
    <Controller
      key={field.id}
      name={`items.${index}.name`}
      render={({ field: input }) => <input {...input} />}
    />
  ));
}
```

Valid edge case:

```tsx
import { Controller } from "react-hook-form";

function Email() {
  return (
    <Controller
      name="email"
      shouldUnregister
      render={({ field: input }) => <input {...input} />}
    />
  );
}
```

## Limitations and fixes

Reports `<Controller shouldUnregister />`, `<Controller shouldUnregister={true} />`, and `useController({ shouldUnregister: true })` when nested inside a `useFieldArray().fields.map()` / `.flatMap()` callback (including row-preserving chains) or when matched by static array-name prefix and shared control in the same function body. Explicit `false`, `undefined`, dynamic expressions, and separate components are skipped. No automatic fix removes props that change payload retention.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF Controller shouldUnregister](https://react-hook-form.com/docs/usecontroller/controller)
- [RHF useFieldArray](https://react-hook-form.com/docs/usefieldarray)
