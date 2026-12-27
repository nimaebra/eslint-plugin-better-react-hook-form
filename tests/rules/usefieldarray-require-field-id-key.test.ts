import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "../../src/rules/usefieldarray-require-field-id-key.js";

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});

ruleTester.run("usefieldarray-require-field-id-key", rule, {
  valid: [
    {
      name: "null branches are allowed when the returned row uses the configured key",
      code: `
        import { useFieldArray } from "react-hook-form";
        function Example({ visible }) {
          const { fields } = useFieldArray({ name: "contacts", keyName: "rowKey" });
          return fields.map((field) => {
            if (!visible) return;
            return visible ? <input key={field.rowKey} /> : null;
          });
        }
      `,
    },
    {
      name: "tracked fields keyed by field.id",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <input key={field.id} />);
        }
      `,
    },
    {
      name: "aliased fields keyed by field.id",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields: contactFields } = useFieldArray({ name: "contacts" });

          return contactFields.map((item) => {
            return <input key={item.id} />;
          });
        }
      `,
    },
    {
      name: "methods object fields keyed by field.id",
      code: `
        import * as RHF from "react-hook-form";

        function Example() {
          const fieldArray = RHF.useFieldArray({ name: "contacts" });

          return fieldArray.fields.map((field) => <input key={field.id} />);
        }
      `,
    },
    {
      name: "unrelated fields map is ignored",
      code: `
        function Example() {
          const fields = [{ id: "1" }];

          return fields.map((field, index) => <input key={index} />);
        }
      `,
    },
    {
      name: "template literal containing field.id is valid",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ prefix }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.filter(Boolean).map((field) => (
            <input key={\`\${prefix}-\${field.id}\`} />
          ));
        }
      `,
    },
    {
      name: "logical expression returning field.id keyed element is valid",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ visible }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.flatMap((field) => visible && <input key={field.id} />);
        }
      `,
    },
    {
      name: "nullish coalescing fallback with field.id is valid",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ fallback }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.toReversed().map((field) => fallback ?? <input key={field.id} />);
        }
      `,
    },
    {
      name: "concat breaks row-preserving chain conservatively",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.concat([]).map((field, index) => <input key={index} />);
        }
      `,
    },
    {
      name: "v8 accepts field.key as the generated identifier",
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <input key={field.key} />);
        }
      `,
    },
    {
      name: "v8 ignores removed keyName option and expects field.key",
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts", keyName: "customId" });

          return fields.map((field) => <input key={field.key} />);
        }
      `,
    },
    {
      name: "deeply chained row-preserving methods with TS assertions accept field.id",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields
            .filter(Boolean)
            .slice(0, 5)
            .toSorted()
            .map((field) => <input key={(field.id as string)!} />);
        }
      `,
    },
    {
      name: "v7 dynamic keyName is skipped conservatively",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ keyName }: { keyName: string }) {
          const { fields } = useFieldArray({ name: "contacts", keyName });

          return fields.map((field, index) => <input key={index} />);
        }
      `,
    },
    {
      name: "v7 spread options on useFieldArray skip conservatively",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example(opts: Record<string, unknown>) {
          const { fields } = useFieldArray({ name: "contacts", ...opts });

          return fields.map((field, index) => <input key={index} />);
        }
      `,
    },
    {
      name: "non-function map callback and missing item param skip safely",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example(renderRow) {
          const { fields } = useFieldArray({ name: "contacts" });

          return [fields.map(renderRow), fields.map(() => <input />)];
        }
      `,
    },
    {
      name: "computed key or finally return with valid field.id passes",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => {
            try {
              const id = field.id;
              return <input key={id} />;
            } finally {
              // noop
            }
          });
        }
      `,
    },
    {
      name: "unrelated variable key expression skips safely",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ getKey }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <input key={getKey(field)} />);
        }
      `,
    },
    {
      name: "template literal with dynamic non-index key passes",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ getKey }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <input key={\`\${getKey(field)}-row\`} />);
        }
      `,
    },
  ],
  invalid: [
    {
      name: "only the returned branch with an index key is reported",
      code: `
        import { useFieldArray } from "react-hook-form";
        function Example({ editing }) {
          const { fields } = useFieldArray({ name: "contacts", keyName: undefined });
          return fields.map((field, index) => {
            if (editing) return <input key={field.id} />;
            else return <span key={index} />;
          });
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          line: 7,
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";
        function Example({ editing }) {
          const { fields } = useFieldArray({ name: "contacts", keyName: undefined });
          return fields.map((field, index) => {
            if (editing) return <input key={field.id} />;
            else return <span key={field.id} />;
          });
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "index key in tracked fields map",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={index} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={field.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "other field property used as key",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields: contactFields } = useFieldArray({ name: "contacts" });

          return contactFields.map((contact) => <input key={contact.email} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "contact", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields: contactFields } = useFieldArray({ name: "contacts" });

          return contactFields.map((contact) => <input key={contact.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "methods object fields map with non-id key",
      code: `
        import * as RHF from "react-hook-form";

        function Example() {
          const fieldArray = RHF.useFieldArray({ name: "contacts" });

          return fieldArray.fields.map((row) => {
            return <input key={row.name} />;
          });
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "row", key: "id" },
              output: `
        import * as RHF from "react-hook-form";

        function Example() {
          const fieldArray = RHF.useFieldArray({ name: "contacts" });

          return fieldArray.fields.map((row) => {
            return <input key={row.id} />;
          });
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "template literal interpolating index is invalid",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={\`row-\${index}\`} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={field.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "string concatenation with index and field.id is invalid",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => (
            <input key={"row-" + index + "-" + field.id} />
          ));
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => (
            <input key={field.id} />
          ));
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "filtered flatMap with switch/try and non-id template is invalid",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ mode }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.filter(Boolean).flatMap((field) => {
            try {
              switch (mode) {
                case "a":
                  return <input key={\`row-\${field.email}\`} />;
                default:
                  return <input key={field.id} />;
              }
            } catch {
              return null;
            }
          });
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example({ mode }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.filter(Boolean).flatMap((field) => {
            try {
              switch (mode) {
                case "a":
                  return <input key={field.id} />;
                default:
                  return <input key={field.id} />;
              }
            } catch {
              return null;
            }
          });
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "logical OR branch missing key is reported",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example({ fallback }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => fallback || <input />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example({ fallback }) {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => fallback || <input key={field.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "v8 rejects field.id and recommends field.key",
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <input key={field.id} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          data: { item: "field", key: "key" },
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "key" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <input key={field.key} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "v8 rejects index key and recommends field.key",
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={index} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          data: { item: "field", key: "key" },
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "key" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={field.key} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "v8 ignores custom keyName option when flagging row key",
      settings: { "better-react-hook-form": { reactHookFormVersion: "8" } },
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts", keyName: "customId" });

          return fields.map((field) => <input key={field.customId} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          data: { item: "field", key: "key" },
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "key" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts", keyName: "customId" });

          return fields.map((field) => <input key={field.key} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "flatMap returning a fragment is reported",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.flatMap((field) => <><input key={field.id} /></>);
        }
      `,
      errors: [
        { messageId: "useFieldIdKey", data: { item: "field", key: "id" } },
      ],
      output: null,
    },
    {
      name: "TS satisfies expression on index key is reported",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={index satisfies number} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          data: { item: "field", key: "id" },
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={field.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "suggests replacing an invalid key prop on a JSX element",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={index} />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          data: { item: "field", key: "id" },
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field, index) => <input key={field.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "suggests inserting key after TSX generic type arguments",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <Row<Item> />);
        }
      `,
      errors: [
        {
          messageId: "useFieldIdKey",
          data: { item: "field", key: "id" },
          suggestions: [
            {
              messageId: "useGeneratedKey",
              data: { item: "field", key: "id" },
              output: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map((field) => <Row<Item> key={field.id} />);
        }
      `,
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "omits suggestion when row parameter is destructured",
      code: `
        import { useFieldArray } from "react-hook-form";

        function Example() {
          const { fields } = useFieldArray({ name: "contacts" });

          return fields.map(({ email }) => <input key={email} />);
        }
      `,
      errors: [
        { messageId: "useFieldIdKey", data: { item: "field", key: "id" } },
      ],
      output: null,
    },
  ],
});
