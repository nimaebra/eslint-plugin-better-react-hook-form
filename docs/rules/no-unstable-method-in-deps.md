# better-react-hook-form/no-unstable-method-in-deps

📝 Disallow unstable React Hook Form v8 methods in React hook dependency arrays.

💼 This rule is enabled in the following configs: 🌐 `all`, 8️⃣ `recommendedV8`, 🛡️ `strictV8`.

<!-- end auto-generated rule header -->

In React Hook Form v8, `useForm()` and `useFormContext()` rebind `register`, `watch`, `getValues`, `getErrors`, and `getFieldState` on state changes (via `updateMethodsReference()`) so React Compiler observes fresh references. Listing those methods in React hook dependency arrays causes effects to re-run or callbacks and memos to invalidate on every form state change.

## Rule details

The statements after the imports go inside a component or custom hook.

Incorrect:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

const { register } = useForm();
useEffect(() => {
  register("email");
}, [register]);
```

Correct:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

const { reset } = useForm();
useEffect(() => {
  reset();
}, [reset]);
```

Valid edge case:

```tsx
import { useEffect } from "react";
import { createFormControl } from "react-hook-form";

const form = createFormControl();
useEffect(() => {
  form.register("email");
}, [form.register]);
```

## Limitations and fixes

Checks imported `useEffect`, `useLayoutEffect`, `useInsertionEffect`, `useMemo`, `useCallback`, and `useImperativeHandle`, including React namespace/default members, aliases, and TypeScript assertions on array items. Only methods from `useForm()` and `useFormContext()` are flagged; `createFormControl()` methods remain stable, and whole form method objects are covered by `no-form-methods-object-in-deps`. Unrelated hooks, shadowed bindings, reassigned variables, and spread arguments that obscure the dependency-array position are ignored. No automatic fix is provided because removing dependencies can change closure semantics.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF v8 prerelease](https://github.com/react-hook-form/react-hook-form/releases/tag/v8.0.0-beta.6)
- [RHF useform](https://react-hook-form.com/docs/useform)
