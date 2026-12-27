import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-watch-in-event-handler.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-watch-in-event-handler", rule, {
  valid: [
    // Render-time watch is allowed
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); const email = watch("email"); return <span>{email}</span>; }`,
    // Using getValues() inside event handler / handleSubmit / effect
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { getValues, handleSubmit } = useForm(); useEffect(() => { console.log(getValues("email")); }, [getValues]); return <form onSubmit={handleSubmit((data) => console.log(data))}><button onClick={() => console.log(getValues("email"))} /></form>; }`,
    // Callback overload is skipped (handled by no-deprecated-watch-callback)
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); useEffect(() => { const sub = watch(() => {}); return () => sub.unsubscribe(); }, [watch]); return null; }`,
    // JSX render prop is not an event handler
    `import { useForm, Controller } from "react-hook-form"; function F() { const { watch } = useForm(); return <Controller name="a" render={({ field }) => <input {...field} placeholder={watch("b")} />} />; }`,
    // Non-event helper function with unknown invocation context
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); function compute() { return watch("a"); } return <div>{compute()}</div>; }`,
    // Shadowed watch
    `function F() { const watch = (n) => n; return <button onClick={() => watch("email")} />; }`,
    // Top-level watch
    `import { createFormControl } from "react-hook-form"; const f = createFormControl(); const v = f.watch("email");`,
    // Spread arg inside non-event render prop is safe
    `import { useForm, Controller } from "react-hook-form"; function F(args) { const { watch } = useForm(); return <Controller render={() => watch(...args)} />; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return <button onClick={() => console.log(watch("email"))} />; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "a 'onClick' handler" },
        },
      ],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; function F() { const { watch } = useFormContext(); return <form onSubmit={() => watch()} />; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "a 'onSubmit' handler" },
        },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { watch, handleSubmit } = useForm(); return <form onSubmit={handleSubmit(() => { console.log(watch("a")); })} />; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "a handleSubmit() callback" },
        },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { watch, handleSubmit } = useForm(); return <form onSubmit={handleSubmit(save, () => { console.log(watch("a")); })} />; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "a handleSubmit() callback" },
        },
      ],
    },
    {
      code: `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); useEffect(() => { console.log(watch("email")); }, [watch]); return null; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "an effect callback" },
        },
      ],
    },
    {
      code: `import { useLayoutEffect } from "react"; import * as RHF from "react-hook-form"; function F() { const form = RHF.useForm(); useLayoutEffect(() => { form.watch(["a", "b"]); }, [form.watch]); return null; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "an effect callback" },
          suggestions: [
            {
              messageId: "replaceWithGetValues",
              output: `import { useLayoutEffect } from "react"; import * as RHF from "react-hook-form"; function F() { const form = RHF.useForm(); useLayoutEffect(() => { form.getValues(["a", "b"]); }, [form.watch]); return null; }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { watch, getValues } = useForm(); return <button onClick={() => console.log(watch("email"))} />; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "a 'onClick' handler" },
          suggestions: [
            {
              messageId: "replaceWithGetValues",
              output: `import { useForm } from "react-hook-form"; function F() { const { watch, getValues } = useForm(); return <button onClick={() => console.log(getValues("email"))} />; }`,
            },
          ],
        },
      ],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F(args) { const { watch } = useForm(); return <button onChange={() => watch(...args)} />; }`,
      errors: [
        {
          messageId: "avoidWatchInEventHandler",
          data: { context: "a 'onChange' handler" },
        },
      ],
    },
  ],
});
