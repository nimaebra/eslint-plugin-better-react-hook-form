import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "../../src/rules/no-stacked-usefieldarray-actions.js";

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});

ruleTester.run("no-stacked-usefieldarray-actions", rule, {
  valid: [
    {
      name: "single action in a callback",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append } = useFieldArray({ name: "contacts" });

          return (
            <button
              type="button"
              onClick={() => {
                append({ email: "hello@example.com" });
              }}
            />
          );
        }
      `,
    },
    {
      name: "actions split across blocks",
      code: `
        import { useEffect } from "react";
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append, remove } = useFieldArray({ name: "contacts" });

          useEffect(() => {
            remove(0);
          }, [remove]);

          return (
            <button
              type="button"
              onClick={() => {
                append({ email: "hello@example.com" });
              }}
            />
          );
        }
      `,
    },
    {
      name: "unrelated helper names are ignored",
      code: `
        function Example() {
          const append = () => undefined;
          const remove = () => undefined;

          append();
          remove();
        }
      `,
    },
    {
      name: "single methods object action",
      code: `
        import * as RHF from "react-hook-form";

        function Example() {
          const fieldArray = RHF.useFieldArray({ name: "contacts" });

          fieldArray.append({ email: "hello@example.com" });
        }
      `,
    },
    {
      name: "async loop with await is skipped",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append } = useFieldArray({ name: "contacts" });

          async function load(items) {
            for (const item of items) {
              await save(item);
              append(item);
            }
          }

          return load;
        }
      `,
    },
    {
      name: "conditional append inside loop is skipped",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append } = useFieldArray({ name: "contacts" });

          function load(items) {
            items.forEach((item) => {
              if (item.active) {
                append(item);
              }
            });
          }

          return load;
        }
      `,
    },
    {
      name: "forEach with await inside block is skipped",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append } = useFieldArray({ name: "contacts" });

          function load(items) {
            items.forEach(async (item) => {
              await save(item);
              append(item);
            });
          }

          return load;
        }
      `,
    },
    {
      name: "forEach with non-function argument is skipped",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append } = useFieldArray({ name: "contacts" });
          const cb = (x) => append(x);
          [1, 2].forEach(cb);
        }
      `,
    },
  ],
  invalid: [
    {
      name: "append and remove in the same click handler",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append, remove } = useFieldArray({ name: "contacts" });

          return (
            <button
              type="button"
              onClick={() => {
                append({ email: "hello@example.com" });
                remove(0);
              }}
            />
          );
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "aliased actions in the same function",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append: addContact, replace } = useFieldArray({ name: "contacts" });

          function handleClick() {
            addContact({ email: "hello@example.com" });
            replace([]);
          }

          return <button type="button" onClick={handleClick} />;
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "methods object actions in one block",
      code: `
        import * as RHF from "react-hook-form";

        function Example() {
          const fieldArray = RHF.useFieldArray({ name: "contacts" });

          const handleClick = () => {
            fieldArray.swap(0, 1);
            fieldArray.move(1, 0);
          };

          return <button type="button" onClick={handleClick} />;
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "non-adjacent synchronous actions separated by logging",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { append, remove } = useFieldArray({ name: "contacts" });

          const handleClick = () => {
            append({ email: "hello@example.com" });
            const nextIndex = 0;
            console.log(nextIndex);
            remove(nextIndex);
          };

          return <button type="button" onClick={handleClick} />;
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "synchronous forEach loop calling append",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ items }) {
          const { append } = useFieldArray({ name: "contacts" });

          return (
            <button
              type="button"
              onClick={() => items.forEach((item) => append(item))}
            />
          );
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "synchronous for-of loop calling prepend",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ items }) {
          const { prepend } = useFieldArray({ name: "contacts" });

          function addAll() {
            for (const item of items) {
              prepend(item);
            }
          }

          return addAll;
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "forEach block body calling append",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ items }) {
          const { append } = useFieldArray({ name: "contacts" });

          function addAll() {
            items.forEach((item) => {
              append(item);
            });
          }

          return addAll;
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
    {
      name: "single-statement for loop calling append",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ items }) {
          const { append } = useFieldArray({ name: "contacts" });

          for (const item of items) append(item);
        }
      `,
      errors: [{ messageId: "avoidStackingActions" }],
      output: null,
    },
  ],
});
