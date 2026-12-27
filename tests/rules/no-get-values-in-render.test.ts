import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-get-values-in-render.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-get-values-in-render", rule, {
  valid: [
    // Inside event handler
    `import { useForm } from "react-hook-form"; function F() { const { getValues } = useForm(); return <button onClick={() => console.log(getValues("email"))} />; }`,
    // Inside useEffect
    `import { useEffect } from "react"; import { useForm } from "react-hook-form"; function F() { const { getValues } = useForm(); useEffect(() => { console.log(getValues("email")); }, [getValues]); return <div />; }`,
    // Inside useState initializer
    `import { useState } from "react"; import { useForm } from "react-hook-form"; function F() { const { getValues } = useForm(); const [initial] = useState(() => getValues("email")); return <div>{initial}</div>; }`,
    // Inside useMemo / useCallback
    `import { useCallback } from "react"; import { useForm } from "react-hook-form"; function F() { const { getValues } = useForm(); const read = useCallback(() => getValues("email"), [getValues]); return <button onClick={read} />; }`,
    // Inside handleSubmit callback
    `import { useForm } from "react-hook-form"; function F() { const { handleSubmit, getValues } = useForm(); return <form onSubmit={handleSubmit(() => getValues())} />; }`,
    // Non-JSX helper function
    `import { useForm } from "react-hook-form"; function useRead() { const { getValues } = useForm(); return getValues("email"); }`,
    // Module-level createFormControl
    `import { createFormControl } from "react-hook-form"; const form = createFormControl(); form.getValues("email");`,
    // Shadowed getValues
    `import { useForm } from "react-hook-form"; function F(getValues: (k: string) => string) { useForm(); return <div>{getValues("email")}</div>; }`,
    // Using watch() during render is fine
    `import { useForm } from "react-hook-form"; function F() { const { watch } = useForm(); return <div>{watch("email")}</div>; }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { getValues } = useForm(); return <div>{getValues("email")}</div>; }`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { getValues } = useForm(); const value = getValues("email"); return <div>{value}</div>; }`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
    {
      code: `import { useFormContext } from "react-hook-form"; const F = () => { const form = useFormContext(); return <span>{form.getValues()}</span>; };`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; const F = (form: ReturnType<typeof useForm>) => <span>{useForm().getValues("a")}</span>;`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
    {
      code: `import { createFormControl } from "react-hook-form"; const form = createFormControl(); function F() { return <>{form.getValues("a")}</>; }`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
    {
      // Arrow expression body returning JSX with getValues
      code: `import { useForm } from "react-hook-form"; const form = useForm(); const F = () => <div>{form.getValues("x")}</div>;`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
    {
      // Conditional render returning JSX
      code: `import { useForm } from "react-hook-form"; function F({ show }: { show: boolean }) { const { getValues } = useForm(); if (!show) return null; return <div>{getValues("x")}</div>; }`,
      errors: [{ messageId: "avoidGetValuesInRender" }],
    },
  ],
});
