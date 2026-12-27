# better-react-hook-form/no-form-methods-object-in-deps

📝 Disallow whole form method objects in React hook dependency arrays.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

Depend on the individual methods used by an imported React hook instead of the entire form methods object.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

const methods = useForm();
useEffect(() => methods.reset(), [methods]);
```

Correct:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

const { reset } = useForm();
useEffect(() => reset(), [reset]);
```

Valid edge case:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

const { formState } = useForm();
useEffect(() => {
  console.log(formState.isDirty);
}, [formState]);
```

## Limitations and fixes

Checks imported `useEffect`, `useLayoutEffect`, `useInsertionEffect`, `useMemo`, `useCallback`, and `useImperativeHandle`, including React namespace/default members, aliases, and TypeScript assertions on array items. The separate `formState` object and module-level `createFormControl()` objects are valid dependencies. Unrelated hooks and spread arguments that obscure the dependency-array position are ignored. No automatic fix rewrites closures or dependency lists.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF formprovider](https://react-hook-form.com/docs/formprovider)
- [RHF useform](https://react-hook-form.com/docs/useform)
