import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-reset-in-submit-handler.js";

const tester = new RuleTester();

tester.run("no-reset-in-submit-handler", rule, {
  valid: [
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { handleSubmit, reset, formState } = useForm(); useEffect(() => { if (formState.isSubmitSuccessful) reset(); }, [formState.isSubmitSuccessful, reset]); return handleSubmit(save); }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit, reset } = useForm(); return handleSubmit(save, () => reset()); }`,
    `import { useForm } from "react-hook-form"; function F() { const a = useForm(); const b = useForm(); return a.handleSubmit(() => b.reset()); }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit, resetDefaultValues } = useForm(); return handleSubmit((data) => resetDefaultValues(data)); }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit, reset } = useForm(); return handleSubmit(() => { const defer = () => reset(); return defer; }); }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return handleSubmit(...args); }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { handleSubmit, reset } = useForm(); return handleSubmit((data) => { save(data); reset(); }); }`,
      errors: [{ messageId: "avoidResetInSubmitHandler" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { handleSubmit, reset } = useForm(); const onValid = () => reset(); return handleSubmit(onValid); }`,
      errors: [{ messageId: "avoidResetInSubmitHandler" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl(); function onValid() { form.reset(); } form.handleSubmit(onValid);`,
      errors: [{ messageId: "avoidResetInSubmitHandler" }],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; function F() { const { handleSubmit, reset } = useFormContext(); return handleSubmit(function () { if (ok) reset(); }); }`,
      errors: [{ messageId: "avoidResetInSubmitHandler" }],
    },
  ],
});
