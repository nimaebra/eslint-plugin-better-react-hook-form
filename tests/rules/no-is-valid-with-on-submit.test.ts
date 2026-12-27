import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-is-valid-with-on-submit.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-is-valid-with-on-submit", rule, {
  valid: [
    // Valid reactive validation modes
    `import { useForm } from "react-hook-form"; function F() { const { formState: { isValid } } = useForm({ mode: "onChange" }); return <button disabled={!isValid} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm({ mode: "onBlur" }); return <button disabled={!formState.isValid} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm({ mode: "onTouched" }); return <button disabled={!formState.isValid} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm({ mode: "all" }); return <button disabled={!formState.isValid} />; }`,
    // Dynamic mode expression
    `import { useForm } from "react-hook-form"; function F({ mode }: { mode: "onChange" | "onSubmit" }) { const { formState: { isValid } } = useForm({ mode }); return <button disabled={!isValid} />; }`,
    // Unknown options spread
    `import { useForm } from "react-hook-form"; function F(opts: any) { const { formState: { isValid } } = useForm({ ...opts }); return <button disabled={!isValid} />; }`,
    `import { useForm } from "react-hook-form"; function F(opts: any) { const { formState: { isValid } } = useForm({ mode: "onSubmit", ...opts }); return <button disabled={!isValid} />; }`,
    // useFormContext (mode unknown in this file)
    `import { useFormContext } from "react-hook-form"; function F() { const { formState: { isValid } } = useFormContext(); return <button disabled={!isValid} />; }`,
    // useFormState without local useForm control
    `import { useFormState } from "react-hook-form"; function F() { const { isValid } = useFormState(); return <button disabled={!isValid} />; }`,
    `import { useFormState } from "react-hook-form"; function F({ control }: any) { const { isValid } = useFormState({ control }); return <button disabled={!isValid} />; }`,
    // Reading other formState properties in onSubmit mode
    `import { useForm } from "react-hook-form"; function F() { const { formState: { isDirty, errors } } = useForm(); return <div>{String(isDirty)}{String(errors)}</div>; }`,
    // Shadowed useForm
    `import { useForm as _ } from "react-hook-form"; function F(useForm: any) { const { formState: { isValid } } = useForm(); return <button disabled={!isValid} />; }`,
    // AssignmentPattern on formState prevents alias resolution (conservatively skipped)
    `import { useForm } from "react-hook-form"; function F() { const { formState = {} } = useForm(); const { isValid } = formState; return isValid; }`,
    // useFormState with trailing unknown spread overrides control
    `import { useForm, useFormState } from "react-hook-form"; function F(opts: any) { const { control } = useForm(); const { isValid } = useFormState({ control, ...opts }); return <button disabled={!isValid} />; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { formState: { isValid } } = useForm(); return <button disabled={!isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { formState: { isValid } } = useForm({ mode: "onSubmit" }); return <button disabled={!isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { formState: { isValid } } = useForm({ mode: undefined }); return <button disabled={!isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const form = useForm(); return <button disabled={!form.formState.isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { formState } = useForm(); const { isValid = false } = formState; return <button disabled={!isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { useForm, useFormState } from "react-hook-form"; function F() { const { control } = useForm(); const { isValid } = useFormState({ control }); return <button disabled={!isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl({ mode: "onSubmit" }); const valid = form.formState.isValid;`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const { formControl } = createFormControl(); const { formState: { isValid } } = formControl;`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      // Spread before control still proves control (last-write semantics)
      code: `import { useForm, useFormState } from "react-hook-form"; function F(opts: any) { const { control } = useForm(); const { isValid } = useFormState({ ...opts, control }); return <button disabled={!isValid} />; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
    {
      // AssignmentPattern wrapper around nested destructuring
      code: `import { useForm } from "react-hook-form"; function F() { const { formState: { isValid } = {} } = useForm(); return isValid; }`,
      errors: [{ messageId: "avoidIsValidWithOnSubmit" }],
    },
  ],
});
