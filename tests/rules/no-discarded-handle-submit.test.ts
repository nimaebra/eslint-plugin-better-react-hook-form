import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-discarded-handle-submit.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-discarded-handle-submit", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onSubmit={handleSubmit(save)} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onSubmit={(e) => handleSubmit(save)(e)} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); const submit = handleSubmit(save); return <form onSubmit={submit} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <CustomForm onSubmit={() => handleSubmit(save)} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onSubmit={() => handleSubmit(save)} onSubmit={realHandler} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onSubmit={() => handleSubmit(save)} {...override} />; }`,
    `const handleSubmit = () => () => {}; function F() { return <form onSubmit={() => { handleSubmit(save); }} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const form = useForm(); form.handleSubmit = custom; return <form onSubmit={() => { form.handleSubmit(save); }} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onClick={() => handleSubmit(save)} />; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onSubmit={() => { handleSubmit(save); }} />; }`,
      errors: [{ messageId: "discardedHandleSubmit" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { handleSubmit } = useForm(); return <form onSubmit={() => handleSubmit(save)} />; }`,
      errors: [{ messageId: "discardedHandleSubmit" }],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; function F() { const { handleSubmit } = useFormContext(); return <form onSubmit={function () { return handleSubmit(save); }} />; }`,
      errors: [{ messageId: "discardedHandleSubmit" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl(); form.handleSubmit(save);`,
      errors: [{ messageId: "discardedHandleSubmit" }],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { const methods = RHF.useForm(); const submit = methods.handleSubmit; return <form onSubmit={() => { (submit as any)(save); }} />; }`,
      errors: [{ messageId: "discardedHandleSubmit" }],
    },
  ],
});
