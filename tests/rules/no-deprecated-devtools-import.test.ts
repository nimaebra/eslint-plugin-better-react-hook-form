import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-deprecated-devtools-import.js";

const tester = new RuleTester();

tester.run("no-deprecated-devtools-import", rule, {
  valid: [
    `import { DevTool } from "react-hook-form/devtools";`,
    `import { DevTool } from 'react-hook-form/devtools';`,
    `import { useForm } from "react-hook-form";`,
    `export { DevTool } from "react-hook-form/devtools";`,
    `export * from "react-hook-form/devtools";`,
    `import { foo } from "@hookform/resolvers";`,
  ],
  invalid: [
    {
      code: `import { DevTool } from "@hookform/devtools";`,
      errors: [
        {
          messageId: "useCoreDevtools",
          suggestions: [
            {
              messageId: "replaceWithCoreDevtools",
              output: `import { DevTool } from "react-hook-form/devtools";`,
            },
          ],
        },
      ],
    },
    {
      code: `import { DevTool } from '@hookform/devtools';`,
      errors: [
        {
          messageId: "useCoreDevtools",
          suggestions: [
            {
              messageId: "replaceWithCoreDevtools",
              output: `import { DevTool } from 'react-hook-form/devtools';`,
            },
          ],
        },
      ],
    },
    {
      code: `export { DevTool } from "@hookform/devtools";`,
      errors: [
        {
          messageId: "useCoreDevtools",
          suggestions: [
            {
              messageId: "replaceWithCoreDevtools",
              output: `export { DevTool } from "react-hook-form/devtools";`,
            },
          ],
        },
      ],
    },
    {
      code: `export * from '@hookform/devtools';`,
      errors: [
        {
          messageId: "useCoreDevtools",
          suggestions: [
            {
              messageId: "replaceWithCoreDevtools",
              output: `export * from 'react-hook-form/devtools';`,
            },
          ],
        },
      ],
    },
  ],
});
