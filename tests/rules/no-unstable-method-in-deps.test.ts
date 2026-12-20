import { RuleTester } from "@typescript-eslint/rule-tester";
import rule from "../../src/rules/no-unstable-method-in-deps.js";

const ruleTester = new RuleTester();

ruleTester.run("no-unstable-method-in-deps", rule, {
  valid: [
    // Stable methods in RHF v8
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form() {
       const { setValue, reset, handleSubmit, trigger, clearErrors, setError, setFocus, unregister, subscribe, control, resetField, setValues, resetDefaultValues } = useForm();
       useEffect(() => {
         reset();
       }, [setValue, reset, handleSubmit, trigger, clearErrors, setError, setFocus, unregister, subscribe, control, resetField, setValues, resetDefaultValues]);
     }`,
    // createFormControl methods remain stable
    `import { useEffect } from "react";
     import { createFormControl } from "react-hook-form";
     const form = createFormControl();
     function Form() {
       useEffect(() => {
         form.register("name");
       }, [form.register, form.watch, form.getValues, form.getErrors, form.getFieldState]);
     }`,
    // Whole form object is handled by no-form-methods-object-in-deps
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form() {
       const form = useForm();
       useEffect(() => {
         form.reset();
       }, [form]);
     }`,
    // Unrelated hook
    `import { useForm } from "react-hook-form";
     function useCustomEffect(_fn: () => void, _deps: unknown[]) {}
     function Form() {
       const { register } = useForm();
       useCustomEffect(() => {}, [register]);
     }`,
    // Spread obscures dependency array position
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form(args: [() => void, unknown[]]) {
       const { register } = useForm();
       useEffect(...args, [register]);
     }`,
    // Shadowed register
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form() {
       const { register: _r } = useForm();
       const register = () => {};
       useEffect(() => {
         register();
       }, [register]);
     }`,
    // Reassigned method
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form() {
       let { register } = useForm();
       register = (() => {}) as typeof register;
       useEffect(() => {}, [register]);
     }`,
    // Non-array deps
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form(deps: unknown[]) {
       const { watch } = useForm();
       void watch;
       useEffect(() => {}, deps);
     }`,
    // Sparse array hole
    `import { useEffect } from "react";
     import { useForm } from "react-hook-form";
     function Form() {
       const { reset } = useForm();
       useEffect(() => {}, [, reset]);
     }`,
    // React hook without deps (not in tracked list)
    `import { useState } from "react";
     import { useForm } from "react-hook-form";
     function Form() {
       const { register } = useForm();
       useState([register]);
     }`,
  ],
  invalid: [
    {
      code: `import { useEffect } from "react";
             import { useForm } from "react-hook-form";
             function Form() {
               const { register } = useForm();
               useEffect(() => {
                 register("email");
               }, [register]);
             }`,
      errors: [
        {
          messageId: "avoidUnstableMethod",
          data: { method: "register", hook: "useEffect" },
        },
      ],
    },
    {
      code: `import { useCallback } from "react";
             import { useForm } from "react-hook-form";
             function Form() {
               const { watch, getValues, getErrors, getFieldState } = useForm();
               useCallback(() => {
                 return [watch("a"), getValues("a"), getErrors("a"), getFieldState("a")];
               }, [watch, getValues, getErrors, getFieldState]);
             }`,
      errors: [
        {
          messageId: "avoidUnstableMethod",
          data: { method: "watch", hook: "useCallback" },
        },
        {
          messageId: "avoidUnstableMethod",
          data: { method: "getValues", hook: "useCallback" },
        },
        {
          messageId: "avoidUnstableMethod",
          data: { method: "getErrors", hook: "useCallback" },
        },
        {
          messageId: "avoidUnstableMethod",
          data: { method: "getFieldState", hook: "useCallback" },
        },
      ],
    },
    {
      code: `import * as React from "react";
             import * as RHF from "react-hook-form";
             function Form() {
               const form = RHF.useFormContext();
               React.useMemo(() => form.getValues(), [form.getValues]);
             }`,
      errors: [
        {
          messageId: "avoidUnstableMethod",
          data: { method: "getValues", hook: "useMemo" },
        },
      ],
    },
    {
      code: `import { useImperativeHandle } from "react";
             import { useForm } from "react-hook-form";
             function Form(ref: React.Ref<unknown>) {
               const { register: reg } = useForm();
               useImperativeHandle(ref, () => ({ reg }), [reg!]);
             }`,
      errors: [
        {
          messageId: "avoidUnstableMethod",
          data: { method: "register", hook: "useImperativeHandle" },
        },
      ],
    },
    {
      code: `import { useLayoutEffect } from "react";
             import { useForm } from "react-hook-form";
             function Form() {
               const { getErrors } = useForm();
               useLayoutEffect(() => {
                 getErrors();
               }, [getErrors]);
             }`,
      errors: [
        {
          messageId: "avoidUnstableMethod",
          data: { method: "getErrors", hook: "useLayoutEffect" },
        },
      ],
    },
    {
      code: `import { useInsertionEffect } from "react";
             import { useForm } from "react-hook-form";
             function Form() {
               const { getFieldState } = useForm();
               useInsertionEffect(() => {
                 getFieldState("a");
               }, [getFieldState]);
             }`,
      errors: [
        {
          messageId: "avoidUnstableMethod",
          data: { method: "getFieldState", hook: "useInsertionEffect" },
        },
      ],
    },
  ],
});
