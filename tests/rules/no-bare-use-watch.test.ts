import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-bare-use-watch.js";

const tester = new RuleTester();

tester.run("no-bare-use-watch", rule, {
  valid: [
    `import { useWatch } from "react-hook-form"; function F() { return useWatch({ name: "email" }); }`,
    `import { useWatch } from "react-hook-form"; function F() { return useWatch({ name: ["first", "last"] }); }`,
    `import { useWatch } from "react-hook-form"; function F(fieldName: string) { return useWatch({ name: fieldName }); }`,
    `import { useWatch } from "react-hook-form"; function F(opts: any) { return useWatch({ ...opts }); }`,
    `import { useWatch } from "react-hook-form"; function F(opts: any) { return useWatch(...opts); }`,
    `import { useWatch } from "react-hook-form"; function F(opts: any) { return useWatch(opts); }`,
    // Shadowed / non-RHF useWatch
    `function useWatch() {} useWatch();`,
    `import { useWatch } from "other-lib"; useWatch();`,
  ],
  invalid: [
    {
      code: `import { useWatch } from "react-hook-form"; function F() { return useWatch(); }`,
      errors: [{ messageId: "avoidBareUseWatch" }],
    },
    {
      code: `import { useWatch } from "react-hook-form"; function F() { return useWatch(undefined); }`,
      errors: [{ messageId: "avoidBareUseWatch" }],
    },
    {
      code: `import { useWatch } from "react-hook-form"; function F() { return useWatch({}); }`,
      errors: [{ messageId: "avoidBareUseWatch" }],
    },
    {
      code: `import { useWatch } from "react-hook-form"; function F({ control }: any) { return useWatch({ control }); }`,
      errors: [{ messageId: "avoidBareUseWatch" }],
    },
    {
      code: `import { useWatch } from "react-hook-form"; function F({ control }: any) { return useWatch({ control, name: undefined }); }`,
      errors: [{ messageId: "avoidBareUseWatch" }],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { return RHF.useWatch({ defaultValue: {} }); }`,
      errors: [{ messageId: "avoidBareUseWatch" }],
    },
  ],
});
