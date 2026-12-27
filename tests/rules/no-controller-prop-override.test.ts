import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-controller-prop-override.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-controller-prop-override", rule, {
  valid: [
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} />} />;`,
    // Destructured rest pattern
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field: { onChange, ...rest } }) => <input {...rest} onChange={(e) => onChange(e)} />} />;`,
    `import { useController } from "react-hook-form"; function F() { const { field } = useController({ name: "email" }); const { value, ...rest } = field; return <input {...rest} value={value ?? ""} />; }`,
    // Composition after spread referencing the same field instance
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} value={field.value ?? ""} />} />;`,
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); log(e); }} />} />;`,
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={(props) => <input {...props.field} onBlur={(e) => { props.field.onBlur(); log(e); }} />} />;`,
    `import { useController } from "react-hook-form"; function F(localRef: { current: HTMLInputElement | null }) { const { field } = useController({ name: "email" }); return <input {...field} ref={(el) => { field.ref(el); localRef.current = el; }} />; }`,
    // Non-overridden props
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} className="input" placeholder="hi" />} />;`,
    // Non-RHF spread
    `function F(field: Record<string, unknown>) { return <input {...field} onChange={() => {}} />; }`,
    // Shadowed useController
    `import { useController as _ } from "react-hook-form"; function F(useController: any) { const { field } = useController({ name: "email" }); return <input {...field} onChange={() => {}} />; }`,
    // Mutated field binding
    `import { useController } from "react-hook-form"; function F() { let { field } = useController({ name: "email" }); field = other; return <input {...field} onChange={() => {}} />; }`,
    // Overwritten Controller render prop
    `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} onChange={() => {}} />} render={() => <input />} />;`,
  ],
  invalid: [
    {
      code: `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} onChange={() => {}} />} />;`,
      errors: [{ messageId: "propOverridesField", data: { prop: "onChange" } }],
    },
    {
      code: `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} value="fixed" />} />;`,
      errors: [{ messageId: "propOverridesField", data: { prop: "value" } }],
    },
    {
      code: `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} name="other" />} />;`,
      errors: [{ messageId: "propOverridesField", data: { prop: "name" } }],
    },
    {
      code: `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input {...field} ref={localRef} />} />;`,
      errors: [{ messageId: "propOverridesField", data: { prop: "ref" } }],
    },
    {
      code: `import { Controller } from "react-hook-form"; const v = <Controller name="email" render={({ field }) => <input onBlur={() => {}} {...field} />} />;`,
      errors: [{ messageId: "fieldOverridesProp", data: { prop: "onBlur" } }],
    },
    {
      code: `import { useController } from "react-hook-form"; function F() { const { field } = useController({ name: "email" }); return <input {...field} onChange={() => {}} />; }`,
      errors: [{ messageId: "propOverridesField", data: { prop: "onChange" } }],
    },
    {
      // Referencing a different Controller's field.value should still report
      code: `import { useController } from "react-hook-form"; function F() { const a = useController({ name: "a" }); const b = useController({ name: "b" }); return <input {...a.field} value={b.field.value} />; }`,
      errors: [{ messageId: "propOverridesField", data: { prop: "value" } }],
    },
    {
      // TS assertion around spread
      code: `import { useController } from "react-hook-form"; function F() { const { field } = useController({ name: "a" }); return <input {...(field as any)} name="b" />; }`,
      errors: [{ messageId: "propOverridesField", data: { prop: "name" } }],
    },
    {
      // Boolean/empty attribute after spread
      code: `import { useController } from "react-hook-form"; function F() { const { field } = useController({ name: "a" }); return <input {...field} value="x" name />; }`,
      errors: [
        { messageId: "propOverridesField", data: { prop: "value" } },
        { messageId: "propOverridesField", data: { prop: "name" } },
      ],
    },
  ],
});
