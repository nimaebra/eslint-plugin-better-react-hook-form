import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-unawaited-trigger.js";

const tester = new RuleTester();

tester.run("no-unawaited-trigger", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; async function F() { const { trigger } = useForm(); if (await trigger("email")) save(); }`,
    `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); trigger("email").then((ok) => ok && save()); }`,
    `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); trigger("email"); }`,
    `import { useForm } from "react-hook-form"; function F(ready) { const { trigger } = useForm(); ready && trigger("email"); }`,
    `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); return trigger("email"); }`,
    `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); const result = trigger("email"); return result; }`,
    `const trigger = () => true; if (trigger("email")) save();`,
    `import { useForm } from "react-hook-form"; function F() { const form = useForm(); form.trigger = () => true; if (form.trigger("email")) save(); }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); if (trigger("email")) save(); }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; function F() { const { trigger } = useFormContext(); if (!trigger()) return; }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); return trigger("email") ? "ok" : "bad"; }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl(); form.trigger("email") && save();`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { const { trigger } = RHF.useForm(); while (trigger("email")) {} }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); do {} while (trigger("email")); }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); for (; trigger("email"); ) {} }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { trigger } = useForm(); trigger("email") || fallback(); }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; async function F() { const { trigger } = useForm(); if (trigger("email")) save(); }`,
      errors: [
        {
          messageId: "unawaitedTrigger",
          suggestions: [
            {
              messageId: "addAwait",
              output: `import { useForm } from "react-hook-form"; async function F() { const { trigger } = useForm(); if (await trigger("email")) save(); }`,
            },
          ],
        },
      ],
    },
    {
      // Wrapped in TS assertion inside async function: omit suggestion conservatively
      code: `import { useForm } from "react-hook-form"; async function F() { const { trigger } = useForm(); if (trigger("email") as unknown as boolean) save(); }`,
      errors: [{ messageId: "unawaitedTrigger" }],
    },
  ],
});
