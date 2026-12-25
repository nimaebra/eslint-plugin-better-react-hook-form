import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-conditional-formstate-read.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-conditional-formstate-read", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; function F() { const { formState: { isDirty, isValid } } = useForm(); return <button disabled={!isDirty || !isValid} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); const dirty = formState.isDirty; const valid = formState.isValid; return <button disabled={!dirty || !valid} />; }`,
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { formState, reset } = useForm(); useEffect(() => { if (formState.isSubmitSuccessful) reset(); }, [formState.isSubmitSuccessful, reset]); return null; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); return <button disabled={!formState.isDirty || !formState.isDirty} />; }`,
    `import { useFormState } from "react-hook-form"; function F() { const state = useFormState(); return state.errors.name ? <span /> : null; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); const { isValid } = formState; return cond ? formState.isValid : isValid; }`,
    `function F({ formState, cond }) { return cond && formState.isValid; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); const { isValid = false } = formState; return cond && formState.isValid; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState: { errors = {} } = {} } = useForm(); return cond && errors; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); const check = () => formState.isValid; return <button onClick={check} />; }`,
    `import { useForm } from "react-hook-form"; const { formState } = useForm(); const ok = cond && formState.isValid;`,
    `import { useForm } from "react-hook-form"; function F({ cond }) { const { formState: { errors = {} } = {} } = useForm(); return cond && errors; }`,
    `import { useForm } from "react-hook-form"; function F({ cond }) { const { formState: { ...rest } } = useForm(); return cond && rest; }`,
    `import { useForm } from "react-hook-form"; function F({ cond }) { const { [dynamicKey]: val } = useForm(); return cond && val; }`,
    `import { useForm } from "react-hook-form"; function F({ cond }) { const { formState } = useForm(); return cond && formState.unknownCustom; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); return <button disabled={!formState.isDirty || !formState.isValid} />; }`,
      errors: [
        { messageId: "conditionalFormStateRead", data: { name: "isValid" } },
      ],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; function F({ ready }) { const { formState } = useFormContext(); return ready ? formState.errors.name : null; }`,
      errors: [
        { messageId: "conditionalFormStateRead", data: { name: "errors" } },
      ],
    },
    {
      code: `import { useFormState } from "react-hook-form"; function F({ show }) { const state = useFormState(); if (show) { return state.isDirty; } return null; }`,
      errors: [
        { messageId: "conditionalFormStateRead", data: { name: "isDirty" } },
      ],
    },
    {
      code: `import { useController } from "react-hook-form"; function F({ mode }) { const { formState } = useController({ name: "a" }); switch (mode) { case "x": return formState.touchedFields; default: return null; } }`,
      errors: [
        {
          messageId: "conditionalFormStateRead",
          data: { name: "touchedFields" },
        },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F({ cond }) { const a = useForm(); const b = useForm(); const d = a.formState.isDirty; return cond && b.formState.isDirty; }`,
      errors: [
        { messageId: "conditionalFormStateRead", data: { name: "isDirty" } },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F({ cond }) { const a = useForm(); const b = useForm(); return (a.formState.isDirty ? b.formState.isDirty : false) && a.formState.isDirty; }`,
      errors: [
        { messageId: "conditionalFormStateRead", data: { name: "isDirty" } },
      ],
    },
  ],
});
