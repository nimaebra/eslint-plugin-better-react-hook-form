import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-set-value-whole-field-array.js";

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("no-set-value-whole-field-array", rule, {
  valid: [
    // Indexed element update is fine
    `import { useForm, useFieldArray } from "react-hook-form"; function F() { const { control, setValue } = useForm(); useFieldArray({ control, name: "items" }); setValue("items.0.name", "Ada"); }`,
    // Ordinary array field not managed by useFieldArray
    `import { useForm } from "react-hook-form"; function F() { const { setValue } = useForm(); setValue("tags", ["a", "b"]); }`,
    // Different control instances
    `import { useForm, useFieldArray } from "react-hook-form"; function F() { const a = useForm(); const b = useForm(); useFieldArray({ control: a.control, name: "items" }); b.setValue("items", []); }`,
    // Unknown / spread options on useFieldArray
    `import { useForm, useFieldArray } from "react-hook-form"; function F(opts) { const { setValue } = useForm(); useFieldArray({ ...opts, name: "items" }); setValue("items", []); }`,
    `import { useForm, useFieldArray } from "react-hook-form"; function F() { const { setValue } = useForm(); useFieldArray(...args); setValue("items", []); }`,
    // Unknown control binding
    `import { useForm, useFieldArray } from "react-hook-form"; function F(control) { const { setValue } = useForm(); useFieldArray({ control, name: "items" }); setValue("items", []); }`,
    // Dynamic name on setValue or useFieldArray
    `import { useForm, useFieldArray } from "react-hook-form"; function F({ name }) { const { control, setValue } = useForm(); useFieldArray({ control, name: "items" }); setValue(name, []); }`,
    `import { useForm, useFieldArray } from "react-hook-form"; function F({ name }) { const { control, setValue } = useForm(); useFieldArray({ control, name }); setValue("items", []); }`,
    // Spread arg on setValue
    `import { useForm, useFieldArray } from "react-hook-form"; function F(args) { const { control, setValue } = useForm(); useFieldArray({ control, name: "items" }); setValue(...args); }`,
    // Omitted control in useFieldArray does NOT match a separate local useForm()
    `import { useForm, useFieldArray } from "react-hook-form"; function F() { const { setValue } = useForm(); useFieldArray({ name: "items" }); setValue("items", []); }`,
    // Shadowed setValue
    `import { useFieldArray } from "react-hook-form"; function F(setValue) { useFieldArray({ name: "items" }); setValue("items", []); }`,
    // Top-level setValue with unrelated field array inside component
    `import { createFormControl, useFieldArray } from "react-hook-form"; const f = createFormControl(); f.setValue("items", []); function F() { useFieldArray({ control: f.control, name: "items" }); }`,
  ],
  invalid: [
    // Direct call in same function with matching control
    {
      code: `import { useForm, useFieldArray } from "react-hook-form"; function F() { const { control, setValue } = useForm(); useFieldArray({ control, name: "items" }); setValue("items", []); }`,
      errors: [
        { messageId: "preferReplaceForFieldArray", data: { name: "items" } },
      ],
    },
    // Inside nested event handler callback (onClick)
    {
      code: `import { useForm, useFieldArray } from "react-hook-form"; function F() { const { control, setValue } = useForm(); useFieldArray({ control, name: "items" }); return <button onClick={() => setValue("items", [])} />; }`,
      errors: [
        { messageId: "preferReplaceForFieldArray", data: { name: "items" } },
      ],
    },
    // Inside useEffect callback even when useFieldArray is declared below handler
    {
      code: `import { useEffect } from "react"; import { useForm, useFieldArray } from "react-hook-form"; function F() { const { control, setValue } = useForm(); const resetAll = () => setValue("rows", []); useFieldArray({ control, name: "rows" }); useEffect(() => { resetAll(); }, []); }`,
      errors: [
        { messageId: "preferReplaceForFieldArray", data: { name: "rows" } },
      ],
    },
    // Omitted / undefined control in useFieldArray paired with useFormContext()
    {
      code: `import { useFormContext, useFieldArray } from "react-hook-form"; function F() { const { setValue } = useFormContext(); useFieldArray({ name: "items" }); return <button onClick={() => setValue("items", [])} />; }`,
      errors: [
        { messageId: "preferReplaceForFieldArray", data: { name: "items" } },
      ],
    },
    // Explicit undefined control paired with useFormContext()
    {
      code: `import { useFormContext, useFieldArray } from "react-hook-form"; function F() { const { setValue } = useFormContext(); useFieldArray({ control: undefined, name: "items" }); setValue(\`items\`, []); }`,
      errors: [
        { messageId: "preferReplaceForFieldArray", data: { name: "items" } },
      ],
    },
    // Module-level createFormControl() shared across component
    {
      code: `import * as RHF from "react-hook-form"; const form = RHF.createFormControl(); function F() { RHF.useFieldArray({ control: form.control, name: "items" }); return <button onClick={() => form.setValue("items", [])} />; }`,
      errors: [
        { messageId: "preferReplaceForFieldArray", data: { name: "items" } },
      ],
    },
  ],
});
