import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-removed-field-array-key-name.js";

const ruleTester = new RuleTester();

ruleTester.run("no-removed-field-array-key-name", rule, {
  valid: [
    `import { useFieldArray } from "react-hook-form";
     function Form() {
       return useFieldArray({ name: "items" });
     }`,
    `import { useFieldArray } from "react-hook-form";
     function Form(options: { name: string }) {
       return useFieldArray({ ...options });
     }`,
    `import { useFieldArray } from "react-hook-form";
     function Form(options: { name: string }) {
       return useFieldArray(options);
     }`,
    `import { useFieldArray } from "react-hook-form";
     function Form(args: [{ name: string }]) {
       return useFieldArray(...args);
     }`,
    `import { useFieldArray } from "react-hook-form";
     function Form() {
       return useFieldArray();
     }`,
    // Unrelated useFieldArray
    `function useFieldArray(_opts: Record<string, unknown>) {}
     useFieldArray({ name: "items", keyName: "customId" });`,
    // Shadowed import
    `import { useFieldArray as rhfUseFieldArray } from "react-hook-form";
     void rhfUseFieldArray;
     function Form() {
       const useFieldArray = (_opts: Record<string, unknown>) => {};
       return useFieldArray({ name: "items", keyName: "customId" });
     }`,
    // Unknown spread overrides earlier keyName
    `import { useFieldArray } from "react-hook-form";
     function Form(extra: Record<string, unknown>) {
       return useFieldArray({ keyName: "customId", ...extra });
     }`,
  ],
  invalid: [
    {
      code: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({ name: "items", keyName: "customId" });
             }`,
      errors: [
        {
          messageId: "removedKeyName",
          suggestions: [
            {
              messageId: "removeKeyName",
              output: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({ name: "items" });
             }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({ keyName: "customId", name: "items" });
             }`,
      errors: [
        {
          messageId: "removedKeyName",
          suggestions: [
            {
              messageId: "removeKeyName",
              output: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({  name: "items" });
             }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({ keyName: "customId" });
             }`,
      errors: [
        {
          messageId: "removedKeyName",
          suggestions: [
            {
              messageId: "removeKeyName",
              output: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({  });
             }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({ name: "items", ["keyName"]: "id" });
             }`,
      errors: [
        {
          messageId: "removedKeyName",
          suggestions: [
            {
              messageId: "removeKeyName",
              output: `import { useFieldArray } from "react-hook-form";
             function Form() {
               return useFieldArray({ name: "items" });
             }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form";
             function Form() {
               const options = { name: "items", keyName: "customId" };
               return useFieldArray(options);
             }`,
      errors: [{ messageId: "removedKeyName" }],
    },
    {
      code: `import * as RHF from "react-hook-form";
             function Form() {
               const base = { keyName: "customId" };
               return RHF.useFieldArray({ name: "items", ...base });
             }`,
      errors: [{ messageId: "removedKeyName" }],
    },
  ],
});
