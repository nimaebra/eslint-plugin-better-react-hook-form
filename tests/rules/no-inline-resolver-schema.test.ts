import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-inline-resolver-schema.js";

const tester = new RuleTester();

tester.run("no-inline-resolver-schema", rule, {
  valid: [
    `import { useForm } from "react-hook-form"; const schema = z.object({ a: z.string() }); function F() { return useForm({ resolver: zodResolver(schema) }); }`,
    `import { useMemo } from "react"; import { useForm } from "react-hook-form"; function F() { const resolver = useMemo(() => zodResolver(z.object({})), []); return useForm({ resolver }); }`,
    `import { useForm } from "react-hook-form"; function F({ minLen }) { return useForm({ resolver: zodResolver(z.object({ name: z.string().min(minLen) })) }); }`,
    `import { useForm } from "react-hook-form"; function F() { const msg = "req"; return useForm({ resolver: zodResolver(z.object({ name: z.string({ message: msg }) })) }); }`,
    `import { useForm } from "react-hook-form"; useForm({ resolver: zodResolver(z.object({ a: z.string() })) });`,
    `import { useForm } from "react-hook-form"; function F() { return useForm({ resolver: customFactory(makeConfig()) }); }`,
    `import { useForm } from "react-hook-form"; function F() { return useForm({ resolver: zodResolver(...args) }); }`,
    `const useForm = (o) => o; function F() { return useForm({ resolver: zodResolver(z.object({})) }); }`,
  ],
  invalid: [
    {
      code: `import { useForm } from "react-hook-form"; function F() { return useForm({ resolver: zodResolver(z.object({ name: z.string() })) }); }`,
      errors: [{ messageId: "avoidInlineResolverSchema" }],
    },
    {
      code: `import { useForm } from "react-hook-form"; const F = () => useForm({ resolver: valibotResolver(v.object({ age: v.number() })) });`,
      errors: [{ messageId: "avoidInlineResolverSchema" }],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { return RHF.useForm({ resolver: resolvers.yupResolver(yup.object({ a: yup.string() })) }); }`,
      errors: [{ messageId: "avoidInlineResolverSchema" }],
    },
  ],
});
