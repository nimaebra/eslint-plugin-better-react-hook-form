# better-react-hook-form/no-register-bracket-syntax

📝 Require dot syntax in register field paths.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

🔧💡 This rule is automatically fixable by the [`--fix` CLI option](https://eslint.org/docs/latest/user-guide/command-line-interface#--fix) and manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

Use dot notation for field paths, matching the documented v7 TypeScript path convention.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useForm } from "react-hook-form";

const { register } = useForm();
register("users[0].name");
```

Correct:

```tsx
import { useForm } from "react-hook-form";

const { register } = useForm();
register("users.0.name");
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

const { register } = useForm();
const indexes = [0];
register(`users.${indexes[0]}.name`);
```

## Limitations and fixes

Resolves `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`). Reports bracket segments in string literals, template literals, and immutable local string/template aliases. Brackets inside interpolated expressions are not path syntax. Fixes unambiguous literal and static-template paths while preserving surrounding TypeScript assertions, and offers an editor suggestion for unambiguous dynamic templates. Malformed paths, quoted keys containing dots, and aliases receive no automatic fix.

Tracking stops after assignments or direct global Object/Reflect mutations of the form methods or their tracked aliases. Mutations hidden inside custom functions, containers, or aliased mutation helpers are not modeled.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF register](https://react-hook-form.com/docs/useform/register)
