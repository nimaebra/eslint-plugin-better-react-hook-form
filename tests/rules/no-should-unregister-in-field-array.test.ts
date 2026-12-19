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
  ],
});
