import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "../../src/rules/no-form-methods-object-in-deps.js";

const ruleTester = new RuleTester();

ruleTester.run("no-form-methods-object-in-deps", rule, {
  valid: [
    {
      code: `
        import { useEffect } from "react";
        import { useForm } from "react-hook-form";

        function Example() {
          const { reset } = useForm();

          useEffect(() => {
            reset({ firstName: "Ada" });
          }, [reset]);
        }
      `,
    },
    {
      code: `
        import React from "react";
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          React.useEffect(() => {
            methods.reset({ firstName: "Ada" });
          }, [methods.reset]);
        }
      `,
    },
    {
      code: `
        import { useEffect } from "react";
        import { useFormContext } from "react-hook-form";

        function Example() {
          const { reset } = useFormContext();

          useEffect(() => {
            reset();
          });
        }
      `,
    },
    {
      code: `
        import { useEffect } from "react";
        import { createFormControl } from "react-hook-form";

        const form = createFormControl();

        function Example() {
          useEffect(() => {
            form.reset();
          }, [form]);
        }
      `,
    },
    {
      code: `
        import { useImperativeHandle } from "react";
        import { useForm } from "react-hook-form";

        function Example({ ref }) {
          const methods = useForm();

          useImperativeHandle(ref, ...args, [methods]);
        }
      `,
    },
    {
      code: `
        import { useState } from "react";
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          useState(() => methods, [methods]);
        }
      `,
    },
  ],
  invalid: [
    {
      code: `
        import { useEffect } from "react";
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          useEffect(() => {
            methods.reset({ firstName: "Ada" });
          }, [methods]);
        }
      `,
      errors: [
        {
          data: {
            hook: "useEffect",
            name: "methods",
          },
          messageId: "avoidWholeMethodsObject",
        },
      ],
    },
    {
      code: `
        import { useCallback as useStableCallback } from "react";
        import { useFormContext as useRHFContext } from "react-hook-form";

        function Example() {
          const methods = useRHFContext();

          return useStableCallback(() => methods.reset(), [methods]);
        }
      `,
      errors: [
        {
          data: {
            hook: "useCallback",
            name: "methods",
          },
          messageId: "avoidWholeMethodsObject",
        },
      ],
    },
    {
      code: `
        import React from "react";
        import * as RHF from "react-hook-form";

        function Example() {
          const methods = RHF.useForm();

          return React.useMemo(() => methods.getValues(), [methods]);
        }
      `,
      errors: [
        {
          data: {
            hook: "useMemo",
            name: "methods",
          },
          messageId: "avoidWholeMethodsObject",
        },
      ],
    },
    {
      code: `
        import { useInsertionEffect } from "react";
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          useInsertionEffect(() => {
            methods.reset();
          }, [methods as any]);
        }
      `,
      errors: [
        {
          data: {
            hook: "useInsertionEffect",
            name: "methods",
          },
          messageId: "avoidWholeMethodsObject",
        },
      ],
    },
    {
      code: `
        import { useImperativeHandle } from "react";
        import { useForm } from "react-hook-form";

        function Example({ ref }) {
          const methods = useForm();

          useImperativeHandle(ref, () => ({ submit: methods.handleSubmit }), [methods!]);
        }
      `,
      errors: [
        {
          data: {
            hook: "useImperativeHandle",
            name: "methods",
          },
          messageId: "avoidWholeMethodsObject",
        },
      ],
    },
    {
      code: `
        import { useLayoutEffect } from "react";
        import { useForm } from "react-hook-form";

        function Example() {
          const methods = useForm();

          useLayoutEffect(() => {
            methods.reset();
          }, [, methods]);
        }
      `,
      errors: [
        {
          data: {
            hook: "useLayoutEffect",
            name: "methods",
          },
          messageId: "avoidWholeMethodsObject",
        },
      ],
    },
  ],
});
