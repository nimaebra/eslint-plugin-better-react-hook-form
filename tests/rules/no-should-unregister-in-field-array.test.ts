import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-should-unregister-in-field-array.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-should-unregister-in-field-array", rule, {
  valid: [
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.map((f, i) => <Controller key={f.id} name={\`items.\${i}.name\`} shouldUnregister={false} render={({ field }) => <input {...field} />} />); }`,
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.map((f, i) => <Controller key={f.id} name={\`items.\${i}.name\`} shouldUnregister={undefined} render={({ field }) => <input {...field} />} />); }`,
    `import { Controller, useFieldArray, useForm } from "react-hook-form"; function F() { const { control } = useForm(); useFieldArray({ control, name: "items" }); return <Controller control={control} name="other" shouldUnregister render={({ field }) => <input {...field} />} />; }`,
    `import { Controller, useFieldArray, useForm } from "react-hook-form"; function F() { const a = useForm(); const b = useForm(); useFieldArray({ control: a.control, name: "items" }); return <Controller control={b.control} name="items.0.name" shouldUnregister render={({ field }) => <input {...field} />} />; }`,
    `import { Controller } from "react-hook-form"; function F() { return <Controller name="email" shouldUnregister render={({ field }) => <input {...field} />} />; }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ name: "items.0.name", shouldUnregister: maybe }); }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ name: "items.0.name", control: unknown, shouldUnregister: true }); }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ ...unknown, name: "items" }); return useController({ name: "items.0.name", shouldUnregister: true }); }`,
    `import { Controller } from "react-hook-form"; const view = <Controller name="email" shouldUnregister render={({ field }) => <input {...field} />} />;`,
    `import { useController, useFieldArray } from "react-hook-form"; function F({ dyn }) { useFieldArray({ name: "items" }); return useController({ name: dyn, shouldUnregister: true }); }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F({ i }) { useFieldArray({ name: "items" }); return useController({ name: \`other.\${i}.name\`, shouldUnregister: true }); }`,
    `import { useController } from "react-hook-form"; const ctrl = useController({ name: "email", shouldUnregister: true });`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController(...args); }`,
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return <Controller name="items.0.name" shouldUnregister={true} control={unknownCtrl} render={({ field }) => <input {...field} />} />; }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ name: "items.0.name", shouldUnregister: true, ...extra }); }`,
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return <Controller name="items.0.name" {...extra} shouldUnregister render={({ field }) => <input {...field} />} />; }`,
    {
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.map((f, i) => <Controller key={f.key} name={\`items.\${i}.name\`} shouldUnregister={false} render={({ field }) => <input {...field} />} />); }`,
    },
    `import { Controller, useFieldArray } from "react-hook-form"; function F({ i }) { useFieldArray({ name: "items" }); return <Controller name={\`other.\${i}.name\`} shouldUnregister render={({ field }) => <input {...field} />} />; }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ name: "items.0.name", ...opts }); }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ shouldUnregister: true }); }`,
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return <Controller name="items.0.name" shouldUnregister={maybe} render={({ field }) => <input {...field} />} />; }`,
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return otherFn(fields, () => <Controller name="email" shouldUnregister render={({ field }) => <input {...field} />} />); }`,
    `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.map((f, i) => <Controller key={f.id} name={\`items.\${i}.name\`} shouldUnregister={unknown} render={({ field }) => <input {...field} />} />); }`,
    `import { useController, useFieldArray, useForm } from "react-hook-form"; function F() { const { control } = useForm(); useFieldArray({ control: undefined, name: "items" }); return useController({ control, name: "items.0.name", shouldUnregister: true }); }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.slice(0).forEach((f, i) => useController({ name: \`other.\${i}.name\`, shouldUnregister: true })); }`,
    `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ name: \`other\`, shouldUnregister: true }); }`,
  ],
  invalid: [
    {
      code: `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.map((f, i) => <Controller key={f.id} name={\`items.\${i}.name\`} shouldUnregister render={({ field }) => <input {...field} />} />); }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { Controller, useFieldArray, useForm } from "react-hook-form"; function F() { const { control } = useForm(); useFieldArray({ control, name: "items" }); return <Controller control={control} name="items.0.name" shouldUnregister={true} render={({ field }) => <input {...field} />} />; }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { useController, useFieldArray } from "react-hook-form"; function F({ i }) { useFieldArray({ name: "items" }); return useController({ name: \`items.\${i}.name\`, shouldUnregister: true }); }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { Controller, useFieldArray } from "react-hook-form"; const { fields } = useFieldArray({ name: "items" }); const rows = fields.filter(Boolean).flatMap((f, i) => <Controller key={f.id} name={\`items.\${i}.name\`} shouldUnregister render={({ field }) => <input {...field} />} />);`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { useController, useFieldArray } from "react-hook-form"; const { fields } = useFieldArray({ name: "items" }); const rows = fields.map((f, i) => useController({ name: \`items.\${i}.name\`, shouldUnregister: true }));`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { useController, useFieldArray } from "react-hook-form"; function F() { useFieldArray({ name: "items" }); return useController({ name: "items", shouldUnregister: true }); }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { Controller, useFieldArray } from "react-hook-form"; const { fields } = useFieldArray({ name: "items" }); const rows = fields.map((f, i) => <Controller key={f.id} name={\`items.\${i}.name\`} shouldUnregister render={({ field }) => <input {...field} />} />);`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { createFormControl, useFieldArray, Controller } from "react-hook-form"; const form = createFormControl(); function F() { useFieldArray({ control: form.control, name: "items" }); const flag = true; return <Controller control={form.control} name="items.0.name" shouldUnregister={flag} render={({ field }) => <input {...field} />} />; }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `import { Controller, useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); return fields.map((f, i) => <Controller key={f.key} name={\`items.\${i}.name\`} shouldUnregister render={({ field }) => <input {...field} />} />); }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
    {
      code: `import { useController, useFieldArray } from "react-hook-form"; function F({ i }) { const flag = true; useFieldArray({ name: "items" }); return useController({ name: \`items.\${i}.name\`, shouldUnregister: flag }); }`,
      errors: [{ messageId: "avoidShouldUnregisterInFieldArray" }],
    },
  ],
});
