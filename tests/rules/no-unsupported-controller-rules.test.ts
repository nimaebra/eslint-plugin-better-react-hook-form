import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-unsupported-controller-rules.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-unsupported-controller-rules", rule, {
  valid: [
    `import { Controller } from "react-hook-form"; const v = <Controller name="age" rules={{ required: true, min: 1 }} render={({ field }) => <input {...field} />} />;`,
    `import { Controller } from "react-hook-form"; const v = <Controller name="age" disabled rules={{ required: true }} render={({ field }) => <input {...field} />} />;`,
    `import { useController } from "react-hook-form"; function F() { return useController({ name: "age", disabled: true, rules: { valueAsNumber: undefined } }); }`,
    `import { useController } from "react-hook-form"; function F() { return useController(...args); }`,
    `import { Controller } from "react-hook-form"; const v = <Controller name="age" rules={{ valueAsNumber: true, ...unknown }} render={({ field }) => <input {...field} />} />;`,
    `const Controller = () => null; const v = <Controller name="age" rules={{ valueAsNumber: true }} />;`,
    `import { Controller } from "react-hook-form"; const v = <Controller name="age" rules={undefined} render={({ field }) => <input {...field} />} />;`,
    `import { Controller } from "react-hook-form"; const v = <Controller name="age" render={({ field }) => <input {...field} />} />;`,
    `import { useController } from "react-hook-form"; function F() { return useController({ name: "age" }); }`,
    `import { useController } from "react-hook-form"; function F(useController) { return useController({ name: "age", rules: { valueAsNumber: true } }); }`,
  ],
  invalid: [
    {
      code: `import { Controller } from "react-hook-form"; const v = <Controller name="age" rules={{ valueAsNumber: true }} render={({ field }) => <input {...field} />} />;`,
      errors: [
        {
          messageId: "unsupportedControllerRule",
          data: { key: "valueAsNumber" },
        },
      ],
    },
    {
      code: `import { useController } from "react-hook-form"; function F() { return useController({ name: "dob", rules: { valueAsDate: true, disabled: true } }); }`,
      errors: [
        {
          messageId: "unsupportedControllerRule",
          data: { key: "valueAsDate" },
        },
        { messageId: "unsupportedControllerRule", data: { key: "disabled" } },
      ],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { const rules = { setValueAs: (v) => v.trim() }; return <RHF.Controller name="name" rules={rules} render={({ field }) => <input {...field} />} />; }`,
      errors: [
        { messageId: "unsupportedControllerRule", data: { key: "setValueAs" } },
      ],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F(base) { return RHF.useController({ name: "age", rules: { ...base, disabled: true } }); }`,
      errors: [
        { messageId: "unsupportedControllerRule", data: { key: "disabled" } },
      ],
    },
  ],
});
