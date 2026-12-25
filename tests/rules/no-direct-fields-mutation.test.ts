import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-direct-fields-mutation.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-direct-fields-mutation", rule, {
  valid: [
    // Field array methods
    `import { useFieldArray } from "react-hook-form"; function F() { const { append, remove } = useFieldArray({ name: "items" }); append({ name: "" }); remove(0); }`,
    // Non-mutating reads and methods
    `import { useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); const len = fields.length; const sorted = fields.toSorted(); const rev = fields.toReversed(); const sliced = fields.slice(0, 2); return [len, sorted, rev, sliced, fields.map((f) => <div key={f.id} />)]; }`,
    // Shallow copy mutation is allowed
    `import { useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); const copy = [...fields].sort(); const copy2 = fields.slice().reverse(); return [copy, copy2]; }`,
    // Unrelated array mutation
    `function F() { const fields = []; fields.push(1); fields[0] = 2; delete fields[0]; }`,
    // Shadowed useFieldArray
    `function F(useFieldArray) { const { fields } = useFieldArray({ name: "items" }); fields.push({}); }`,
    // Delete on unrelated expression
    `function F(obj) { delete obj.a; obj.count++; }`,
    // Reassigned binding skips safely
    `import { useFieldArray } from "react-hook-form"; function F() { const fa = useFieldArray({ name: "items" }); let rows = fa.fields; rows = []; rows.push(1); }`,
  ],
  invalid: [
    {
      code: `import { useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); fields.push({ id: "1" }); }`,
      errors: [
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".push()" },
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); fields.sort(); fields.reverse(); fields.splice(0, 1); }`,
      errors: [
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".sort()" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".reverse()" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".splice()" },
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form"; function F() { const { fields: rows } = useFieldArray({ name: "items" }); rows.pop(); rows.shift(); rows.unshift({}); rows.fill({}); rows.copyWithin(0, 1); }`,
      errors: [
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".pop()" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".shift()" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".unshift()" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".fill()" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: ".copyWithin()" },
        },
      ],
    },
    {
      code: `import * as RHF from "react-hook-form"; function F() { const fa = RHF.useFieldArray({ name: "items" }); fa.fields[0] = { id: "x" }; fa.fields[0].name = "Ada"; fa.fields.length = 0; }`,
      errors: [
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "assignment" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "assignment" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "assignment" },
        },
      ],
    },
    {
      code: `import { useFieldArray } from "react-hook-form"; function F() { const { fields } = useFieldArray({ name: "items" }); fields[0].count++; delete fields[0]; }`,
      errors: [
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "'++'" },
        },
        {
          messageId: "avoidDirectFieldsMutation",
          data: { operation: "delete" },
        },
      ],
    },
  ],
});
