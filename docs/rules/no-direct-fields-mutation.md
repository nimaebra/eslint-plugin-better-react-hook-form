# better-react-hook-form/no-direct-fields-mutation

📝 Disallow mutating the fields array returned by useFieldArray() in place.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

The `fields` array returned by `useFieldArray()` is managed internally by React Hook Form to keep row identities and registered values in sync. Mutating `fields` in place (for example via `.push()`, `.sort()`, `.splice()`, index assignment, or `delete`) bypasses React Hook Form state updates and causes stale UI or lost values.

## Rule details

Incorrect:

```tsx
import { useFieldArray } from "react-hook-form";

function Items() {
  const { fields } = useFieldArray({ name: "items" });
  fields.push({ name: "New" });
  return <div>{fields.length}</div>;
}
```

Correct:

```tsx
import { useFieldArray } from "react-hook-form";

function Items() {
  const { fields, append } = useFieldArray({ name: "items" });
  return (
    <button onClick={() => append({ name: "New" })}>{fields.length}</button>
  );
}
```

Valid edge case:

```tsx
import { useFieldArray } from "react-hook-form";

function Items() {
  const { fields } = useFieldArray({ name: "items" });
  const sorted = [...fields].sort();
  return <div>{sorted.length}</div>;
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, and `recommendedV8`). Flags mutating array methods (`push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin`), direct assignments, update expressions (`++`/`--`), and `delete` targeting a `useFieldArray().fields` reference or its nested elements/length. Non-mutating methods (`map`, `filter`, `slice`, `toSorted`, `toReversed`, etc.) and shallow copies (`[...fields].sort()`, `fields.slice().reverse()`) are allowed. No automatic fix is provided because selecting the matching `useFieldArray` action depends on intent.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF useFieldArray](https://react-hook-form.com/docs/usefieldarray)
