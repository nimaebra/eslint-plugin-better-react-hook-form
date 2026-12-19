import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-register-rules-with-resolver.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-register-rules-with-resolver", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input {...register("name", { required: true })} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm({ resolver: r, progressive: true }); return <input {...register("name", { required: true })} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm({ resolver: r }); return <input {...register("age", { valueAsNumber: true, disabled: false, deps: ["other"] })} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm({ resolver: r }); return <input {...register("name", { required: false, min: undefined })} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm({ resolver: null }); return <input {...register("name", { required: true })} />; }`,
    `import { useForm, Controller } from "react-hook-form"; function F() { const a = useForm({ resolver: r }); const b = useForm(); return <Controller control={b.control} name="x" rules={{ required: true }} render={({ field }) => <input {...field} />} />; }`,
    `import { useForm, Controller } from "react-hook-form"; function F() { useForm({ resolver: r }); return <Controller name="x" rules={{ required: true }} render={({ field }) => <input {...field} />} />; }`,
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm({ resolver: r }); return <input {...register("name", ...args)} />; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { register } = useForm({ resolver: r }); return <input {...register("name", { required: "Needed", minLength: 3 })} />; }`,
      errors: [
        {
          messageId: "avoidRegisterRulesWithResolver",
          data: { key: "required" },
        },
        {
          messageId: "avoidRegisterRulesWithResolver",
          data: { key: "minLength" },
        },
      ],
    },
    {
      code: `import { createFormControl, Controller } from "react-hook-form"; const form = createFormControl({ resolver: r, progressive: false }); const view = <Controller control={form.control} name="email" rules={{ pattern: /@/ }} render={({ field }) => <input {...field} />} />;`,
      errors: [
        {
          messageId: "avoidRegisterRulesWithResolver",
          data: { key: "pattern" },
        },
      ],
    },
    {
      code: `import { useForm, useController } from "react-hook-form"; function F() { const { control } = useForm({ resolver: r }); return useController({ control, name: "age", rules: { validate: (v) => v > 0 } }); }`,
      errors: [
        {
          messageId: "avoidRegisterRulesWithResolver",
          data: { key: "validate" },
        },
      ],
    },
  ],
});
