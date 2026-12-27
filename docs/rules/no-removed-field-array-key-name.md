# better-react-hook-form/no-removed-field-array-key-name

📝 Disallow the removed keyName option in useFieldArray() for React Hook Form v8.

💼 This rule is enabled in the following configs: 🌐 `all`, 8️⃣ `recommendedV8`, 🛡️ `strictV8`.

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

React Hook Form v8 removes the `keyName` option from `useFieldArray()` and always attaches the generated row identifier as `field.key`. Passing `keyName` has no effect in v8.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useFieldArray } from "react-hook-form";

const { fields } = useFieldArray({ name: "items", keyName: "customId" });
```

Correct:

```tsx
import { useFieldArray } from "react-hook-form";

const { fields } = useFieldArray({ name: "items" });
```

Valid edge case:

```tsx
import { useFieldArray } from "react-hook-form";

function Form(extra: Record<string, unknown>) {
  const { fields } = useFieldArray({ keyName: "customId", ...extra });
  return fields;
}
```

## Limitations and fixes

Inspects direct calls to `useFieldArray()` imported from `react-hook-form` (including namespace imports and immutable local aliases), checking direct properties, computed `"keyName"` properties, local options variables, and spreads of known local objects. Unknown spreads that follow `keyName` stop tracking conservatively. No automatic fix is provided because callers must also update row `key` usages to `field.key`. Offers an editor suggestion to remove `keyName` when it is a direct property of an inline options object passed to `useFieldArray()`.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF usefieldarray](https://react-hook-form.com/docs/usefieldarray)
- [RHF v8 prerelease](https://github.com/react-hook-form/react-hook-form/releases/tag/v8.0.0-beta.6)
