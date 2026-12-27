import { describe, expect, it } from "vitest";
import { Linter } from "eslint";
import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import parser from "@typescript-eslint/parser";
import * as ast from "../../src/utils/bindings.js";
import { setSourceSettings } from "../../src/utils/settings.js";

function analyze<T>(
  code: string,
  inspect: (sourceCode: TSESLint.SourceCode, program: TSESTree.Program) => T,
  settings?: Readonly<Record<string, unknown>>,
): T {
  let result!: T;
  const linter = new Linter();
  const messages = linter.verify(
    code,
    [
      {
        files: ["**/*.tsx"],
        ...(settings ? { settings } : {}),
        languageOptions: {
          parser,
          parserOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            ecmaFeatures: { jsx: true },
          },
        },
        plugins: {
          test: {
            rules: {
              inspect: {
                create(context) {
                  setSourceSettings(
                    context.sourceCode as unknown as TSESLint.SourceCode,
                    context.settings,
                  );
                  return {
                    Program(node: TSESTree.Program) {
                      result = inspect(
                        context.sourceCode as unknown as TSESLint.SourceCode,
                        node,
                      );
                    },
                  };
                },
              },
            },
          },
        },
        rules: { "test/inspect": "error" },
      },
    ],
    "test.tsx",
  );
  expect(messages.filter((m) => m.fatal)).toEqual([]);
  return result;
}

function lastCall(program: TSESTree.Program): TSESTree.CallExpression {
  const statement = program.body.at(-1) as TSESTree.ExpressionStatement;
  return statement.expression as TSESTree.CallExpression;
}

function lastJSX(program: TSESTree.Program): TSESTree.JSXOpeningElement {
  const statement = program.body.at(-1) as TSESTree.ExpressionStatement;
  return (statement.expression as TSESTree.JSXElement).openingElement;
}

describe("bindings and static-value helpers", () => {
  it("resolves named, aliased, namespace, default, and computed-member origins", () => {
    const res = analyze(
      `
        import * as RHF from "react-hook-form";
        import React from "react";
        import { useForm as useMyForm } from "react-hook-form";
        const form = useMyForm();
        const reg = form[\`register\`];
        const { control } = RHF.useFormContext();
        const useEff = React.useEffect;
        reg("email");
        control;
        useEff(() => {}, []);
      `,
      (code, program) => {
        const regStmt = program.body[7] as TSESTree.ExpressionStatement;
        const regCall = regStmt.expression as TSESTree.CallExpression;
        const controlStmt = program.body[8] as TSESTree.ExpressionStatement;
        const effStmt = program.body[9] as TSESTree.ExpressionStatement;
        const effCall = effStmt.expression as TSESTree.CallExpression;
        return {
          regOrigin: ast.origin(code, regCall.callee),
          controlOrigin: ast.origin(code, controlStmt.expression),
          effOrigin: ast.origin(code, effCall.callee),
        };
      },
    );

    expect(ast.isFormMethod(res.regOrigin, "register")).toBe(true);
    expect(ast.isFormMethod(res.controlOrigin, "control")).toBe(true);
    expect(res.effOrigin).toMatchObject({
      source: "react",
      name: "useEffect",
      path: [],
    });
  });

  it("resolves createFormControl and createFormControl().formControl methods", () => {
    const res = analyze(
      `
        import { createFormControl } from "react-hook-form";
        const form = createFormControl({ defaultValues: { a: "" } });
        const { register, formControl } = form;
        form.setValue("a", "b");
        formControl.watch(() => {});
        register("a");
      `,
      (code, program) => {
        const calls = program.body
          .slice(3)
          .map(
            (s) =>
              (
                (s as TSESTree.ExpressionStatement)
                  .expression as TSESTree.CallExpression
              ).callee,
          );
        return {
          setValue: ast.origin(code, calls[0]),
          watch: ast.origin(code, calls[1]),
          register: ast.origin(code, calls[2]),
        };
      },
    );

    expect(ast.isFormMethod(res.setValue, "setValue")).toBe(true);
    expect(ast.isFormMethod(res.watch, "watch")).toBe(true);
    expect(ast.isFormMethod(res.register, "register")).toBe(true);
    expect(ast.isFormMethod(res.register, "register", false)).toBe(false);
  });

  it("ignores type-only imports and shadowed or mutated bindings", () => {
    const res = analyze(
      `
        import type { useForm as TypeOnlyForm } from "react-hook-form";
        import { type useForm as InlineTypeForm, useForm } from "react-hook-form";
        const shadowed = (useForm) => {
          const { register } = useForm();
          return register("a");
        };
        const form = useForm();
        const alias = form;
        Object.assign(alias, other);
        form.register("a");
        const direct = useForm();
        direct.register = () => ({});
        direct.register("a");
      `,
      (code, program) => {
        const fn = (
          (program.body[2] as TSESTree.VariableDeclaration).declarations[0]
            .init as TSESTree.ArrowFunctionExpression
        ).body as TSESTree.BlockStatement;
        const shadowedCall = (fn.body[1] as TSESTree.ReturnStatement)
          .argument as TSESTree.CallExpression;
        const mutatedAliasCall = (
          program.body[6] as TSESTree.ExpressionStatement
        ).expression as TSESTree.CallExpression;
        const mutatedDirectCall = (
          program.body[9] as TSESTree.ExpressionStatement
        ).expression as TSESTree.CallExpression;
        const typeOnlyId = (
          (program.body[0] as TSESTree.ImportDeclaration)
            .specifiers[0] as TSESTree.ImportSpecifier
        ).local;
        const inlineTypeId = (
          (program.body[1] as TSESTree.ImportDeclaration)
            .specifiers[0] as TSESTree.ImportSpecifier
        ).local;
        return {
          typeOnly: ast.origin(code, typeOnlyId),
          inlineType: ast.origin(code, inlineTypeId),
          shadowed: ast.origin(code, shadowedCall.callee),
          mutatedAlias: ast.origin(code, mutatedAliasCall.callee),
          mutatedDirect: ast.origin(code, mutatedDirectCall.callee),
        };
      },
    );

    expect(res.typeOnly).toBeNull();
    expect(res.inlineType).toBeNull();
    expect(res.shadowed).toBeNull();
    expect(res.mutatedAlias).toBeNull();
    expect(res.mutatedDirect).toBeNull();
  });

  it("handles reference cycles in aliases and value expressions without looping", () => {
    const res = analyze(
      `
        const a = b;
        const b = a;
        check(a);
      `,
      (code, program) => {
        const arg = lastCall(program).arguments[0];
        return {
          origin: ast.origin(code, arg),
          value: ast.valueExpression(code, arg),
        };
      },
    );

    expect(res.origin).toBeNull();
    expect(res.value.type).toBe("Identifier");
  });

  it("resolves effective Controller render props and rejects overwritten ones", () => {
    const res = analyze(
      `
        import { Controller } from "react-hook-form";
        const effective = <Controller name="a" render={({ field }) => <input {...field} />} />;
        const overwritten = <Controller name="a" render={({ field }) => <input {...field} />} render={() => null} />;
      `,
      (code, program) => {
        const getSpread = (idx: number) => {
          const decl = (program.body[idx] as TSESTree.VariableDeclaration)
            .declarations[0];
          const el = decl.init as TSESTree.JSXElement;
          const renderAttr = el.openingElement
            .attributes[1] as TSESTree.JSXAttribute;
          const fn = (renderAttr.value as TSESTree.JSXExpressionContainer)
            .expression as TSESTree.ArrowFunctionExpression;
          const input = fn.body as TSESTree.JSXElement;
          const spread = input.openingElement
            .attributes[0] as TSESTree.JSXSpreadAttribute;
          return ast.origin(code, spread.argument);
        };
        return {
          effective: getSpread(1),
          overwritten: getSpread(2),
        };
      },
    );

    expect(ast.isHook(res.effective, ["Controller"], ["field"])).toBe(true);
    expect(res.overwritten).toBeNull();
  });

  it("evaluates isUndefined across unshadowed undefined, shadowed undefined, and void expressions", () => {
    const res = analyze(
      `
        const u = undefined;
        const v0 = void 0;
        const vs = void "";
        const vCall = void sideEffect();
        function test(undefined) {
          return [u, v0, vs, vCall, undefined];
        }
      `,
      (code, program) => {
        const fn = program.body[4] as TSESTree.FunctionDeclaration;
        const ret = fn.body.body[0] as TSESTree.ReturnStatement;
        const elems = (ret.argument as TSESTree.ArrayExpression).elements;
        return elems.map((el) => ast.isUndefined(code, el!));
      },
    );

    expect(res).toEqual([true, true, true, false, false]);
  });

  it("evaluates isFunction for arrows, declarations, useCallback, bind, and built-in converters", () => {
    const res = analyze(
      `
        import { useCallback } from "react";
        function declared(v) { return v; }
        const arrow = (v) => v;
        const memoized = useCallback((v) => v, []);
        const bound = declared.bind(null);
        const cyclic = cyclic.bind(null);
        function inner(Number) {
          return [declared, arrow, memoized, bound, parseInt, Number, cyclic, 42];
        }
      `,
      (code, program) => {
        const fn = program.body[6] as TSESTree.FunctionDeclaration;
        const ret = fn.body.body[0] as TSESTree.ReturnStatement;
        const elems = (ret.argument as TSESTree.ArrayExpression).elements;
        return elems.map((el) => ast.isFunction(code, el!));
      },
    );

    expect(res).toEqual([true, true, true, true, true, false, false, false]);
  });

  it("evaluates objectProperty and jsxProperty across getters, __proto__, spreads, and cycles", () => {
    const res = analyze(
      `
        const base = { a: 1, get b() { return 2; } };
        const proto = { __proto__: { a: 1 } };
        const overridden = { ...unknown, a: 2 };
        const invalidated = { a: 2, ...unknown };
        const cyclic = { ...cyclic };
        check(base, proto, overridden, invalidated, cyclic);
        <Comp {...overridden} b={3} {...unknown} c={4} />;
      `,
      (code, program) => {
        const call = (program.body[5] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        const [base, proto, overridden, invalidated, cyclic] = call.arguments;
        const jsx = lastJSX(program);
        return {
          baseA: ast.objectProperty(code, base, "a"),
          baseB: ast.objectProperty(code, base, "b"),
          protoA: ast.objectProperty(code, proto, "a"),
          overriddenA: ast.objectProperty(code, overridden, "a"),
          invalidatedA: ast.objectProperty(code, invalidated, "a"),
          cyclicA: ast.objectProperty(code, cyclic, "a"),
          jsxB: ast.jsxProperty(code, jsx, "b"),
          jsxC: ast.jsxProperty(code, jsx, "c"),
        };
      },
    );

    expect(res.baseA.known).toBe(true);
    expect((res.baseA.value as TSESTree.Literal).value).toBe(1);
    expect(res.baseB.known).toBe(false);
    expect(res.protoA.known).toBe(false);
    expect(res.overriddenA.known).toBe(true);
    expect((res.overriddenA.value as TSESTree.Literal).value).toBe(2);
    expect(res.invalidatedA.known).toBe(false);
    expect(res.cyclicA.known).toBe(false);
    expect(res.jsxB.known).toBe(false);
    expect(res.jsxC.known).toBe(true);
    expect((res.jsxC.value as TSESTree.Literal).value).toBe(4);
  });

  it("evaluates staticString, isEffectHook, and resolveFieldsOrigin", () => {
    const res = analyze(
      `
        import React, { useEffect, useState } from "react";
        import { useFieldArray } from "react-hook-form";
        const name = "items";
        const tmpl = \`users\`;
        const dyn = \`users.\${id}\`;
        const { fields } = useFieldArray({ name });
        useEffect(() => {}, []);
        React.useLayoutEffect(() => {}, []);
        useState(0);
        fields.filter(Boolean).slice(0).toSorted().toReversed();
        fields.concat([]);
        check(name, tmpl, dyn, 42);
      `,
      (code, program) => {
        const eff1 = (program.body[6] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        const eff2 = (program.body[7] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        const st = (program.body[8] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        const chained = (program.body[9] as TSESTree.ExpressionStatement)
          .expression;
        const broken = (program.body[10] as TSESTree.ExpressionStatement)
          .expression;
        const call = lastCall(program);
        return {
          eff1: ast.isEffectHook(code, eff1.callee),
          eff2: ast.isEffectHook(code, eff2.callee),
          st: ast.isEffectHook(code, st.callee),
          chained: ast.isHook(
            ast.resolveFieldsOrigin(code, chained),
            ["useFieldArray"],
            ["fields"],
          ),
          broken: ast.resolveFieldsOrigin(code, broken),
          strings: [
            ast.staticString(code, undefined),
            ...call.arguments.map((arg) => ast.staticString(code, arg)),
          ],
        };
      },
    );

    expect(res).toEqual({
      eff1: true,
      eff2: true,
      st: false,
      chained: true,
      broken: null,
      strings: [null, "items", "users", null, null],
    });
  });

  it("normalizes importSources and customHooks while ignoring shadows, reassignment, and type-only imports", () => {
    const res = analyze(
      `
        import { useForm, FormProvider } from "@acme/forms";
        import * as AcmeForms from "@acme/forms";
        import type { useForm as TypeForm } from "@acme/forms";
        import { useAppForm } from "./hooks";
        import useDefaultForm from "./default-form";
        function useLocalForm() { return {}; }
        const useArrowForm = () => ({});
        let useUnstableForm = () => ({});
        useUnstableForm = () => ({});
        const a = useForm();
        const b = AcmeForms.useFormContext();
        const c = useAppForm();
        const d = useDefaultForm();
        const e = useLocalForm();
        const f = useArrowForm();
        const g = useUnstableForm();
        const view = <FormProvider />;
        function shadowed(useAppForm) {
          return useAppForm().register("x");
        }
        a.register("x");
        b.setValue("x", "y");
        c.register("x");
        d.register("x");
        e.register("x");
        f.register("x");
        g.register("x");
        TypeForm;
        function otherHelper() { return 1; }
        otherHelper();
      `,
      (code, program) => {
        const typeImport = (
          (program.body[2] as TSESTree.ImportDeclaration)
            .specifiers[0] as TSESTree.ImportSpecifier
        ).local;
        const view = (
          (program.body[16] as TSESTree.VariableDeclaration).declarations[0]
            .init as TSESTree.JSXElement
        ).openingElement.name;
        const shadowedFn = program.body[17] as TSESTree.FunctionDeclaration;
        const shadowedCall = (
          shadowedFn.body.body[0] as TSESTree.ReturnStatement
        ).argument as TSESTree.CallExpression;
        const calls = program.body
          .slice(18, 25)
          .map(
            (s) =>
              (
                (s as TSESTree.ExpressionStatement)
                  .expression as TSESTree.CallExpression
              ).callee,
          );
        const helperCall = (program.body[27] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        return {
          typeImport: ast.origin(code, typeImport),
          formProvider: ast.isImport(
            code,
            view,
            "react-hook-form",
            "FormProvider",
          ),
          shadowed: ast.origin(code, shadowedCall.callee),
          regA: ast.isFormMethod(ast.origin(code, calls[0]), "register"),
          setB: ast.isFormMethod(ast.origin(code, calls[1]), "setValue"),
          regC: ast.isFormMethod(ast.origin(code, calls[2]), "register"),
          regD: ast.isFormMethod(ast.origin(code, calls[3]), "register"),
          regE: ast.isFormMethod(ast.origin(code, calls[4]), "register"),
          regF: ast.isFormMethod(ast.origin(code, calls[5]), "register"),
          regG: ast.isFormMethod(ast.origin(code, calls[6]), "register"),
          otherHelper: ast.origin(code, helperCall.callee),
        };
      },
      {
        "better-react-hook-form": {
          importSources: ["@acme/forms"],
          customHooks: {
            useForm: [
              "useAppForm",
              "useDefaultForm",
              "useLocalForm",
              "useArrowForm",
              "useUnstableForm",
            ],
          },
        },
      },
    );

    expect(res).toEqual({
      typeImport: null,
      formProvider: true,
      shadowed: null,
      regA: true,
      setB: true,
      regC: true,
      regD: true,
      regE: true,
      regF: true,
      regG: false,
      otherHelper: null,
    });
  });

  it("ignores customHooks mapping when importing from react-hook-form or importSources", () => {
    const res = analyze(
      `
        import useDefaultFromRHF from "react-hook-form";
        import { useOther } from "@acme/forms";
        useDefaultFromRHF();
        useOther();
      `,
      (code, program) => {
        const c1 = (program.body[2] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        const c2 = (program.body[3] as TSESTree.ExpressionStatement)
          .expression as TSESTree.CallExpression;
        return {
          defaultRHF: ast.origin(code, c1.callee),
          otherFromSource: ast.origin(code, c2.callee),
        };
      },
      {
        "better-react-hook-form": {
          importSources: ["@acme/forms"],
          customHooks: {
            useForm: ["useDefaultFromRHF", "useOther"],
          },
        },
      },
    );

    expect(res.defaultRHF).toMatchObject({
      source: "react-hook-form",
      name: "default",
    });
    expect(res.otherFromSource).toMatchObject({
      source: "react-hook-form",
      name: "useOther",
    });
  });
});
