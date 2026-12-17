import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "../../src/rules/no-register-bracket-syntax.js";

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});

ruleTester.run("no-register-bracket-syntax", rule, {
  valid: [
    {
      name: "brackets used only inside a template interpolation are ignored",
      code: [
        'import { useForm } from "react-hook-form";',
        "const { register } = useForm();",
        "const indexes = [0];",
        "register(`users.${indexes[0]}.name`);",
      ].join("\n"),
    },
    {
      code: `
        import { useForm } from "react-hook-form";

        function Example() {
          const { register } = useForm();

          return <input {...register("users.0.name")} />;
        }
      `,
    },
    {
      code: `
        import { useFormContext } from "react-hook-form";

        function Example() {
          const { register: fieldRegister } = useFormContext();

          return <input {...fieldRegister("users.0.name")} />;
        }
      `,
    },
    {
      code: `
        const register = (name) => name;

        register("users[0].name");
      `,
    },
    {
      name: "spread or missing register argument is skipped",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register();
        register(...args);
      `,
    },
    {
      name: "non-bracket static template literal is valid",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register(\`users.0.name\`);
      `,
    },
    {
      name: "reassigned path variable is skipped",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        let path = "users[0].name";
        path = "users.0.name";
        register(path);
      `,
    },
  ],
  invalid: [
    {
      name: "quoted property segments are fixed while preserving single quotes",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register('contact["email"]');
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register('contact.email');
      `,
    },
    {
      name: "a quoted property containing a dot is reported without a fix",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register('contact["email.work"]');
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: null,
    },
    {
      code: `
        import { useForm } from "react-hook-form";

        function Example() {
          const { register } = useForm();

          return <input {...register("users[0].name")} />;
        }
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: `
        import { useForm } from "react-hook-form";

        function Example() {
          const { register } = useForm();

          return <input {...register("users.0.name")} />;
        }
      `,
    },
    {
      code: `
        import { useFormContext } from "react-hook-form";

        function Example() {
          const { register: rhfRegister } = useFormContext();

          return <input {...rhfRegister("participants[0].email")} />;
        }
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: `
        import { useFormContext } from "react-hook-form";

        function Example() {
          const { register: rhfRegister } = useFormContext();

          return <input {...rhfRegister("participants.0.email")} />;
        }
      `,
    },
    {
      code: `
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          return <input {...methods.register("contacts[0].phone")} />;
        }
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: `
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          return <input {...methods.register("contacts.0.phone")} />;
        }
      `,
    },
    {
      code: [
        'import { useForm } from "react-hook-form";',
        "",
        "function Example() {",
        "  const { register } = useForm();",
        "",
        "  return <input {...register(`users[${0}].name`)} />;",
        "}",
      ].join("\n"),
      errors: [
        {
          messageId: "avoidBracketSyntax",
          suggestions: [
            {
              messageId: "replaceWithDotSyntax",
              output: [
                'import { useForm } from "react-hook-form";',
                "",
                "function Example() {",
                "  const { register } = useForm();",
                "",
                "  return <input {...register(`users.${0}.name`)} />;",
                "}",
              ].join("\n"),
            },
          ],
        },
      ],
      output: null,
    },
    {
      name: "no-substitution template literal is autofixed",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register(\`users[0]['name']\`);
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register(\`users.0.name\`);
      `,
    },
    {
      name: "dynamic template with quoted property dot has no suggestion",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        const idx = 0;
        register(\`users[\${idx}]['a.b']\`);
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: null,
    },
    {
      name: "immutable local path alias is reported without autofix",
      code: `
        import { createFormControl } from "react-hook-form";
        const form = createFormControl();
        const path = "users[0].name";
        form.register(path);
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: null,
    },
    {
      name: "unfixable static template with quoted dot is reported without autofix",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        register(\`users['a.b']\`);
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: null,
    },
    {
      name: "immutable local template alias is reported without autofix",
      code: `
        import { useForm } from "react-hook-form";
        const { register } = useForm();
        const path = \`users[0].name\`;
        register(path);
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: null,
    },
    {
      code: `
        import { useForm } from "react-hook-form";

        function Example() {
          const { register } = useForm<{ contacts: Array<{ email: string }> }>();

          return (
            <input
              {...register("contacts[0].email" as "contacts.0.email")}
            />
          );
        }
      `,
      errors: [{ messageId: "avoidBracketSyntax" }],
      output: `
        import { useForm } from "react-hook-form";

        function Example() {
          const { register } = useForm<{ contacts: Array<{ email: string }> }>();

          return (
            <input
              {...register("contacts.0.email" as "contacts.0.email")}
            />
          );
        }
      `,
    },
  ],
});
