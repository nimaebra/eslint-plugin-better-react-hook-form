import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-register-prop-override.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-register-prop-override", rule, {
  valid: [
    // Normal spread with unrelated props
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input type="text" placeholder="Email" {...register("email")} className="input" />; }`,
    // Destructured rest omits overridden prop
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); const { ref, ...rest } = register("email"); return <input {...rest} ref={ref} />; }`,
    // Wrapper pattern invoking alias.onChange / alias.onBlur / alias.ref
    `import { useForm } from "react-hook-form"; function F({ onTrack }) { const { register } = useForm(); const reg = register("email"); return <input {...reg} onChange={(e) => { reg.onChange(e); onTrack(e); }} />; }`,
    `import { useForm } from "react-hook-form"; function F({ onBlurCustom }) { const { register } = useForm(); const reg = register("email"); return <input {...reg} onBlur={(e) => { reg.onBlur(e); onBlurCustom(); }} />; }`,
    `import { useForm } from "react-hook-form"; function F({ localRef }) { const { register } = useForm(); const reg = register("email"); return <input {...reg} ref={(el) => { reg.ref(el); localRef.current = el; }} />; }`,
    // Shadowed / non-RHF register
    `const register = (n) => ({ name: n }); function F() { return <input {...register("email")} onChange={() => {}} />; }`,
    `import { useForm } from "react-hook-form"; function F(register) { return <input {...register("email")} name="other" />; }`,
    // Empty JSX expression container is safe
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input {...register("email")} />; }`,
    // Prop with no matching register spread
    `function F() { return <input name="email" onChange={() => {}} {...otherProps} />; }`,
    // Namespaced prop not in target list
    `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input {...register("email")} xml:lang="en" />; }`,
  ],
  invalid: [
    // Prop after inline spread overrides register
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input {...register("email")} onChange={() => {}} />; }`,
      errors: [
        { messageId: "propOverridesRegister", data: { prop: "onChange" } },
      ],
    },
    // Prop before inline spread is overridden by register
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input onBlur={() => {}} {...register("email")} />; }`,
      errors: [
        { messageId: "registerOverridesProp", data: { prop: "onBlur" } },
      ],
    },
    // Name prop after spread (never treated as wrapper even with alias)
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); const reg = register("email"); return <input {...reg} name={reg.name} />; }`,
      errors: [{ messageId: "propOverridesRegister", data: { prop: "name" } }],
    },
    // String literal name prop before spread
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); return <input name="other" {...register("email")} />; }`,
      errors: [{ messageId: "registerOverridesProp", data: { prop: "name" } }],
    },
    // Ref prop after spread without composing alias.ref
    {
      code: `import { useForm } from "react-hook-form"; function F({ myRef }) { const { register } = useForm(); const reg = register("email"); return <input {...reg} ref={myRef} />; }`,
      errors: [{ messageId: "propOverridesRegister", data: { prop: "ref" } }],
    },
    // Namespace import + createFormControl + TS assertion
    {
      code: `import * as RHF from "react-hook-form"; const form = RHF.createFormControl(); const el = <input {...form.register("age")} ref={undefined as any} />;`,
      errors: [{ messageId: "propOverridesRegister", data: { prop: "ref" } }],
    },
    // Alias wrapper referencing wrong property still reports
    {
      code: `import { useForm } from "react-hook-form"; function F() { const { register } = useForm(); const reg = register("email"); return <input {...reg} onChange={(e) => { reg.onBlur(e); }} />; }`,
      errors: [
        { messageId: "propOverridesRegister", data: { prop: "onChange" } },
      ],
    },
    // Reassigned alias stops alias tracking for wrapper detection but inline check stays conservative
    {
      code: `import { useForm } from "react-hook-form"; function F({ myRef }) { const { register } = useForm(); return <input {...register("email")} onChange={() => {}} ref={myRef} />; }`,
      errors: [
        { messageId: "propOverridesRegister", data: { prop: "onChange" } },
        { messageId: "propOverridesRegister", data: { prop: "ref" } },
      ],
    },
  ],
});
