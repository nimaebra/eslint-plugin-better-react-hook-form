# better-react-hook-form/no-stacked-usefieldarray-actions

📝 Disallow consecutive actions on the same field array.

💼⚠️ This rule is enabled in the 🌐 `all` config. This rule _warns_ in the following configs: 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

RHF advises against consecutive actions on the same field array. This optional advice is enabled as a warning in strict, not recommended.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useFieldArray } from "react-hook-form";

const { append, remove } = useFieldArray({ name: "users" });
function handleAdd() {
  append({ name: "Ada" });
  remove(0);
}
```

Correct:

```tsx
import { useFieldArray } from "react-hook-form";

const { append, remove } = useFieldArray({ name: "users" });
function handleAdd() {
  append({ name: "Ada" });
}
function handleRemove() {
  remove(0);
}
```

Valid edge case:

```tsx
import { useFieldArray } from "react-hook-form";

const { append } = useFieldArray({ name: "users" });
async function addSequentially(users: Array<{ name: string }>) {
  for (const user of users) {
    await Promise.resolve();
    append(user);
  }
}
```

## Limitations and fixes

Groups synchronous calls on the same `useFieldArray` hook instance in the same block across benign intervening statements (such as logging or local variable declarations), and flags unconditional synchronous `append`/`prepend` calls inside loops (`for`, `for..of`, `for..in`, `while`, `do..while`, and `.forEach()`). Independent arrays, conditional branches, `await`/`yield` boundaries, early exits, and separate blocks stop grouping. No automatic sequencing change is safe.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF usefieldarray](https://react-hook-form.com/docs/usefieldarray)
