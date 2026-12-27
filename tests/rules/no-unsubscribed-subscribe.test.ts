import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-unsubscribed-subscribe.js";

const tester = new RuleTester();

tester.run("no-unsubscribed-subscribe", rule, {
  valid: [
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => subscribe({ callback }), [subscribe]); }`,
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => { const unsub = subscribe({ callback }); return unsub; }, [subscribe]); }`,
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => { cleanups.push(subscribe({ callback })); }, [subscribe]); }`,
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => { const start = () => { subscribe({ callback }); }; start(); }, [subscribe]); }`,
    `import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); subscribe({ callback }); }`,
    `import { useEffect } from "react"; const subscribe = () => () => {}; function F() { useEffect(() => { subscribe({}); }, []); }`,
    `import { useForm } from "react-hook-form"; function useEffect() {} function F() { const { subscribe } = useForm(); useEffect(() => { subscribe({}); }, []); }`,
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const form = useForm(); form.subscribe = custom; useEffect(() => { form.subscribe({}); }, []); }`,
  ],
  invalid: [
    {
      code: `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => { subscribe({ callback }); }, [subscribe]); }`,
      errors: [
        {
          messageId: "unsubscribedSubscribe",
          suggestions: [
            {
              messageId: "returnUnsubscribe",
              output: `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => { return subscribe({ callback }); }, [subscribe]); }`,
            },
          ],
        },
      ],
    },
    {
      code: `import React from "react"; import { useFormContext } from "react-hook-form"; function F() { const { subscribe } = useFormContext(); React.useLayoutEffect(function () { subscribe({ callback }); }, [subscribe]); }`,
      errors: [
        {
          messageId: "unsubscribedSubscribe",
          suggestions: [
            {
              messageId: "returnUnsubscribe",
              output: `import React from "react"; import { useFormContext } from "react-hook-form"; function F() { const { subscribe } = useFormContext(); React.useLayoutEffect(function () { return subscribe({ callback }); }, [subscribe]); }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useInsertionEffect } from "react"; import { createFormControl } from "react-hook-form"; const form = createFormControl(); function F() { useInsertionEffect(() => { form.formControl.subscribe({ callback }); }, []); }`,
      errors: [
        {
          messageId: "unsubscribedSubscribe",
          suggestions: [
            {
              messageId: "returnUnsubscribe",
              output: `import { useInsertionEffect } from "react"; import { createFormControl } from "react-hook-form"; const form = createFormControl(); function F() { useInsertionEffect(() => { return form.formControl.subscribe({ callback }); }, []); }`,
            },
          ],
        },
      ],
    },
    {
      // Existing return statement in effect: omit suggestion
      code: `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F(ready: boolean) { const { subscribe } = useForm(); useEffect(() => { if (!ready) return; subscribe({ callback }); }, [ready, subscribe]); }`,
      errors: [{ messageId: "unsubscribedSubscribe" }],
    },
    {
      // Not last statement in effect: omit suggestion
      code: `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { subscribe } = useForm(); useEffect(() => { subscribe({ callback }); log(); }, [subscribe]); }`,
      errors: [{ messageId: "unsubscribedSubscribe" }],
    },
  ],
});
