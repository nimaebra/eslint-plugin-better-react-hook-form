import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-form-provider-methods-prop.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-form-provider-methods-prop", rule, {
  valid: [
    `import { FormProvider, useForm } from "react-hook-form"; function F() { const methods = useForm(); return <FormProvider {...methods}><form /></FormProvider>; }`,
    `import { FormProvider, useForm } from "react-hook-form"; function F() { const { control } = useForm(); return <FormProvider control={control}><form /></FormProvider>; }`,
    // Non-RHF FormProvider
    `import { FormProvider } from "other-lib"; import { useForm } from "react-hook-form"; function F() { const methods = useForm(); return <FormProvider methods={methods}><form /></FormProvider>; }`,
    // Shadowed FormProvider
    `import { useForm } from "react-hook-form"; function F(FormProvider) { const methods = useForm(); return <FormProvider methods={methods} />; }`,
    // Non-RHF object passed as prop
    `import { FormProvider } from "react-hook-form"; function F(methods) { return <FormProvider methods={methods}><form /></FormProvider>; }`,
    // String attribute
    `import { FormProvider } from "react-hook-form"; const v = <FormProvider id="root" />;`,
  ],
  invalid: [
    {
      code: `import { FormProvider, useForm } from "react-hook-form"; function F() { const methods = useForm(); return <FormProvider methods={methods}><form /></FormProvider>; }`,
      errors: [
        {
          messageId: "avoidMethodsProp",
          data: { prop: "methods" },
          suggestions: [
            {
              messageId: "convertToSpread",
              output: `import { FormProvider, useForm } from "react-hook-form"; function F() { const methods = useForm(); return <FormProvider {...methods}><form /></FormProvider>; }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { FormProvider, useForm } from "react-hook-form"; function F() { return <FormProvider form={useForm()}><form /></FormProvider>; }`,
      errors: [
        {
          messageId: "avoidMethodsProp",
          data: { prop: "form" },
          suggestions: [
            {
              messageId: "convertToSpread",
              output: `import { FormProvider, useForm } from "react-hook-form"; function F() { return <FormProvider {...useForm()}><form /></FormProvider>; }`,
            },
          ],
        },
      ],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { const ctx = RHF.useFormContext(); return <RHF.FormProvider value={ctx}><div /></RHF.FormProvider>; }`,
      errors: [
        {
          messageId: "avoidMethodsProp",
          data: { prop: "value" },
          suggestions: [
            {
              messageId: "convertToSpread",
              output: `import * as RHF from "react-hook-form"; function F() { const ctx = RHF.useFormContext(); return <RHF.FormProvider {...ctx}><div /></RHF.FormProvider>; }`,
            },
          ],
        },
      ],
    },
  ],
});
