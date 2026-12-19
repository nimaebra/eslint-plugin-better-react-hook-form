import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-form-mutation-during-render.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-form-mutation-during-render", rule, {
  valid: [
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { reset } = useForm(); useEffect(() => { reset(); }, [reset]); return <div />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { setValue } = useForm(); return <button onClick={() => setValue("a", 1)} />; }`,
    `import { useForm } from "react-hook-form"; function useHelper() { const { reset } = useForm(); reset(); }`,
    `import { useForm } from "react-hook-form"; const { reset } = useForm(); reset();`,
    `import { useForm } from "react-hook-form"; function F() { const { reset } = useForm(); const fn = () => { reset(); }; return <button onClick={fn} />; }`,
    `function F() { const reset = () => {}; reset(); return <div />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { reset } = useForm(); return () => <div />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { reset } = useForm(); reset(); return [1, 2]; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { reset } = useForm(); reset(); return <div />; }`,
      errors: [
        { messageId: "noMutationDuringRender", data: { method: "reset" } },
      ],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl(); function F() { form.formControl.setValue("a", 1); return <><span /></>; }`,
      errors: [
        { messageId: "noMutationDuringRender", data: { method: "setValue" } },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form"; const F = () => { const { append } = useFieldArray({ name: "items" }); append({ name: "Ada" }); return <div />; };`,
      errors: [
        { messageId: "noMutationDuringRender", data: { method: "append" } },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F({ show }) { const { clearErrors } = useForm(); clearErrors(); if (show) { return [<span />]; } return null; }`,
      errors: [
        {
          messageId: "noMutationDuringRender",
          data: { method: "clearErrors" },
        },
      ],
    },
  ],
});
