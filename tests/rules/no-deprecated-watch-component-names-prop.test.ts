import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-deprecated-watch-component-names-prop.js";

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});

ruleTester.run("no-deprecated-watch-component-names-prop", rule, {
  valid: [
    `import { Watch } from "react-hook-form";
     const view = <Watch name={["a", "b"]} render={([a, b]) => <span>{a}{b}</span>} />;`,
    `import { Watch } from "react-hook-form";
     const view = <Watch name="a" render={(a) => <span>{a}</span>} />;`,
    `import { Watch } from "react-hook-form";
     const view = <Watch render={(v) => <span>{String(v)}</span>} />;`,
    // Unrelated Watch component
    `function Watch(_props: { names: string[] }) { return null; }
     const view = <Watch names={["a"]} />;`,
    // Unknown spread hides whether names is present
    `import { Watch } from "react-hook-form";
     function Form(props: Record<string, unknown>) {
       return <Watch {...props} render={(v) => <span>{String(v)}</span>} />;
     }`,
  ],
  invalid: [
    {
      code: `import { Watch } from "react-hook-form";
             const view = <Watch names={["a", "b"]} render={([a, b]) => <span>{a}{b}</span>} />;`,
      output: `import { Watch } from "react-hook-form";
             const view = <Watch name={["a", "b"]} render={([a, b]) => <span>{a}{b}</span>} />;`,
      errors: [{ messageId: "useNameProp" }],
    },
    {
      code: `import * as RHF from "react-hook-form";
             const view = <RHF.Watch names="a" render={(a) => <span>{a}</span>} />;`,
      output: `import * as RHF from "react-hook-form";
             const view = <RHF.Watch name="a" render={(a) => <span>{a}</span>} />;`,
      errors: [{ messageId: "useNameProp" }],
    },
    {
      code: `import { Watch } from "react-hook-form";
             const W = Watch;
             const view = <W names={["a"]} render={([a]) => <span>{a}</span>} />;`,
      output: `import { Watch } from "react-hook-form";
             const W = Watch;
             const view = <W name={["a"]} render={([a]) => <span>{a}</span>} />;`,
      errors: [{ messageId: "useNameProp" }],
    },
    // Both names and name present: report without autofix
    {
      code: `import { Watch } from "react-hook-form";
             const view = <Watch names={["a"]} name={["b"]} render={([v]) => <span>{v}</span>} />;`,
      errors: [{ messageId: "useNameProp" }],
      output: null,
    },
    // Unknown spread might already supply name: report without autofix
    {
      code: `import { Watch } from "react-hook-form";
             function Form(props: Record<string, unknown>) {
               return <Watch {...props} names={["a"]} render={(v) => <span>{String(v)}</span>} />;
             }`,
      errors: [{ messageId: "useNameProp" }],
      output: null,
    },
    // names passed via local spread object: report on opening element without autofix
    {
      code: `import { Watch } from "react-hook-form";
             const view = <Watch {...{ names: ["a"] }} render={(v) => <span>{String(v)}</span>} />;`,
      errors: [{ messageId: "useNameProp" }],
      output: null,
    },
  ],
});
