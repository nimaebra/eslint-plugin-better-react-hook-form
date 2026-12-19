import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-conflicting-form-validation.js";

const tester = new RuleTester();

tester.run("no-conflicting-form-validation", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; useForm({ resolver: zodResolver(schema) });`,
    `import { useForm } from "react-hook-form"; useForm({ validate: myValidate });`,
    `import { useForm } from "react-hook-form"; useForm({ resolver: undefined, validate: myValidate });`,
    `import { useForm } from "react-hook-form"; useForm({ resolver: null, validate: myValidate });`,
    `import { useForm } from "react-hook-form"; useForm({ resolver: myResolver, validate: false });`,
    `import { useForm } from "react-hook-form"; useForm({ resolver: myResolver, validate: myValidate, ...unknown });`,
    `import { useForm } from "react-hook-form"; useForm(...args);`,
    `import { useForm } from "react-hook-form"; useForm();`,
    `const useForm = (o) => o; useForm({ resolver: r, validate: v });`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; useForm({ resolver: myResolver, validate: myValidate });`,
      errors: [{ messageId: "conflictingFormValidation" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; createFormControl({ resolver: myResolver, validate: (values) => ({}) });`,
      errors: [{ messageId: "conflictingFormValidation" }],
    },
    {
      code: `import * as RHF from "react-hook-form"; const opts = { resolver: myResolver, validate: myValidate }; RHF.useForm(opts);`,
      errors: [{ messageId: "conflictingFormValidation" }],
    },
  ],
});
