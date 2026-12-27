# better-react-hook-form/no-unawaited-trigger

📝 Disallow using the Promise returned by trigger() directly as a boolean condition.

💼 This rule is enabled in the following configs: 🌐 `all`, ✅ `recommended`, 8️⃣ `recommendedV8`, 🔒 `strict`, 🛡️ `strictV8`.

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

`trigger()` returns `Promise<boolean>`. Testing it directly without `await` or `.then()` always evaluates to truthy because a Promise object is always truthy in JavaScript.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: () => void }) {
  const { trigger } = useForm();
  const handleNext = () => {
    if (trigger("email")) save();
  };
  return <button type="button" onClick={handleNext} />;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: () => void }) {
  const { trigger } = useForm();
  const handleNext = async () => {
    if (await trigger("email")) save();
  };
  return <button type="button" onClick={handleNext} />;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form({ save }: { save: () => void }) {
  const { trigger } = useForm();
  const handleNext = () => {
    trigger("email").then((valid) => {
      if (valid) save();
    });
  };
  return <button type="button" onClick={handleNext} />;
}
```

## Limitations and fixes

Checks direct `if`, `while`, `do..while`, `for`, ternary, `!`, and left-hand `&&`/`||` uses of `trigger()` from `useForm`, `useFormContext`, and `createFormControl` (`>=7.55.0`). Allows `await trigger()`, `.then()`, standalone calls, right-hand logical calls, returns, and assignments. JavaScript consumers gain protection without needing type-aware `no-misused-promises`. No automatic fix inserts `await` because it can change the enclosing function's contract. Offers an editor suggestion to insert `await ` when the call is unwrapped and inside an `async` function.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF trigger](https://react-hook-form.com/docs/useform/trigger)
