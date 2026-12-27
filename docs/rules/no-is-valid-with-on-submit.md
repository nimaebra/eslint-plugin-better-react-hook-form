# better-react-hook-form/no-is-valid-with-on-submit

📝 Disallow reading formState.isValid with useForm() or createFormControl() in 'onSubmit' validation mode.

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

In React Hook Form's default `mode: "onSubmit"`, validation only runs when the form is submitted, so `formState.isValid` does not update reactively as users edit fields. Use `mode: "onChange"`, `"onBlur"`, `"onTouched"`, or `"all"` if your UI depends on continuous validity (such as disabling a submit button).

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const {
    formState: { isValid },
  } = useForm();
  return <button disabled={!isValid}>Submit</button>;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const {
    formState: { isValid },
  } = useForm({ mode: "onChange" });
  return <button disabled={!isValid}>Submit</button>;
}
```

Valid edge case:

```tsx
import { useFormContext } from "react-hook-form";

function SubmitButton() {
  const {
    formState: { isValid },
  } = useFormContext();
  return <button disabled={!isValid}>Submit</button>;
}
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, `recommendedV8`, and `strictV8`). Reports `formState.isValid` reads (direct member access or destructuring) when paired with a locally proven `useForm()` or `createFormControl()` call whose effective `mode` is omitted, `undefined`, or `"onSubmit"`. Also supports `useFormState({ control })` when `control` resolves to a local `useForm()` or `createFormControl()` instance. Skips `useFormContext()`, `useFormState()` without a locally proven `control`, unknown options spreads, and dynamic `mode` expressions. No automatic fix is provided because changing validation mode affects UX and validation cost.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF useForm mode](https://react-hook-form.com/docs/useform#mode)
- [RHF formState](https://react-hook-form.com/docs/useform/formstate)
