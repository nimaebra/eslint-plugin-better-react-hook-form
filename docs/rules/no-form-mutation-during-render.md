# better-react-hook-form/no-form-mutation-during-render

📝 Disallow calling form or field-array mutators directly during component render.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

Calling state-mutating form methods (`reset`, `resetField`, `resetDefaultValues`, `setValue`, `setValues`, `setError`, `clearErrors`) or `useFieldArray` mutators directly in a component's render body causes unexpected side effects or infinite render loops.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { reset } = useForm();
  reset();
  return <div />;
}
```

Correct:

```tsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";

function Form() {
  const { reset } = useForm();
  useEffect(() => {
    reset();
  }, [reset]);
  return <div />;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const { setValue } = useForm();
  return (
    <button type="button" onClick={() => setValue("name", "")}>
      Clear
    </button>
  );
}
```

## Limitations and fixes

Checks direct top-level expression statements inside functions that return JSX (`JSXElement` or `JSXFragment`). Resolves `useForm`, `useFormContext`, `createFormControl` (`>=7.55.0`), and `useFieldArray` methods. Nested callbacks, effects, custom hooks without JSX returns, and module top-level code are skipped. No automatic fix moves imperative mutations.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [React keeping components pure](https://react.dev/learn/keeping-components-pure)
- [RHF setValue](https://react-hook-form.com/docs/useform/setvalue)
