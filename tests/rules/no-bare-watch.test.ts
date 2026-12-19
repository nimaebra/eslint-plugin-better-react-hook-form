import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-bare-watch.js";

const tester = new RuleTester();

tester.run("no-bare-watch", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return watch("email"); }`,
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return watch(["email", "name"]); }`,
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return watch(() => {}); }`,
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return watch(...args); }`,
    `const watch = () => {}; watch();`,
    `import { useForm } from "react-hook-form"; function F() { const form = useForm(); form.watch = custom; form.watch(); }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return watch(); }`,
      errors: [{ messageId: "avoidBareWatch" }],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; function F() { const { watch } = useFormContext(); return watch(undefined); }`,
      errors: [{ messageId: "avoidBareWatch" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl(); form.watch(void 0);`,
      errors: [{ messageId: "avoidBareWatch" }],
    },
  ],
});
