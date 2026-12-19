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
      errors: [{ messageId: "unsubscribedSubscribe" }],
    },
    {
      code: `import React from "react"; import { useFormContext } from "react-hook-form"; function F() { const { subscribe } = useFormContext(); React.useLayoutEffect(function () { subscribe({ callback }); }, [subscribe]); }`,
      errors: [{ messageId: "unsubscribedSubscribe" }],
    },
    {
      code: `import { useInsertionEffect } from "react"; import { createFormControl } from "react-hook-form"; const form = createFormControl(); function F() { useInsertionEffect(() => { form.formControl.subscribe({ callback }); }, []); }`,
      errors: [{ messageId: "unsubscribedSubscribe" }],
    },
  ],
});
