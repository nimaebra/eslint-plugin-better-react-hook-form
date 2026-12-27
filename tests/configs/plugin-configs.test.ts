import { describe, expect, it } from "vitest";
import { ESLint } from "eslint";
import parser from "@typescript-eslint/parser";
import packageJson from "../../package.json";
import plugin, { configs, flatConfigs, rules } from "../../src/index.js";
import { presetNames } from "../../src/configs/index.js";
import { ruleRegistry } from "../../src/rules/registry.js";

describe("plugin API", () => {
  it("exports matching plugin metadata, flat presets, and zero legacy aliases", () => {
    expect(plugin.meta.version).toBe(packageJson.version);
    expect(plugin.meta.name).toBe(packageJson.name);
    expect(plugin.rules).toBe(rules);
    expect(plugin.configs).toBe(configs);
    expect(plugin.configs).toBe(flatConfigs);
    expect(plugin.flatConfigs).toBe(flatConfigs);
    expect(configs).not.toHaveProperty("flat/recommended");
    for (const name of presetNames) {
      expect(configs[name]).toBe(flatConfigs[name]);
      expect(flatConfigs[name][0].plugins?.["better-react-hook-form"]).toBe(
        plugin,
      );
    }
  });
  it("removes unsupported blanket restrictions and exports all 39 rules", () => {
    for (const name of [
      "destructuring-formstate",
      "no-use-watch",
      "no-values-with-shouldunregister",
    ])
      expect(rules).not.toHaveProperty(name);
    expect(Object.keys(rules)).toHaveLength(39);
  });
  it("exposes promoted v2 recommended, strict, recommendedV8, strictV8, and all presets", () => {
    const recommended = {
      "better-react-hook-form/no-conflicting-form-validation": "error",
      "better-react-hook-form/no-conflicting-value-transforms": "error",
      "better-react-hook-form/no-deprecated-watch-callback": "warn",
      "better-react-hook-form/no-discarded-handle-submit": "error",
      "better-react-hook-form/no-double-register": "error",
      "better-react-hook-form/no-duplicate-usefieldarray": "error",
      "better-react-hook-form/no-empty-usefieldarray-action": "error",
      "better-react-hook-form/no-form-methods-object-in-deps": "error",
      "better-react-hook-form/no-nested-form-provider": "warn",
      "better-react-hook-form/no-register-bracket-syntax": "error",
      "better-react-hook-form/no-unawaited-trigger": "error",
      "better-react-hook-form/no-undefined-controller-default-value": "error",
      "better-react-hook-form/no-undefined-controller-on-change": "error",
      "better-react-hook-form/no-undefined-set-value": "error",
      "better-react-hook-form/no-unsubscribed-subscribe": "error",
      "better-react-hook-form/no-unsupported-controller-rules": "error",
      "better-react-hook-form/usefieldarray-require-field-id-key": "error",
    };
    const strictOnly = {
      "better-react-hook-form/no-bare-watch": "warn",
      "better-react-hook-form/no-conditional-formstate-read": "warn",
      "better-react-hook-form/no-reset-in-submit-handler": "warn",
      "better-react-hook-form/no-should-unregister-in-field-array": "warn",
      "better-react-hook-form/no-stacked-usefieldarray-actions": "warn",
      "better-react-hook-form/prefer-useformstate-over-formstate-context":
        "warn",
    };
    const v8Rules = {
      ...recommended,
      "better-react-hook-form/no-deprecated-watch-callback": "error",
      "better-react-hook-form/no-deprecated-watch-component-names-prop":
        "error",
      "better-react-hook-form/no-removed-field-array-key-name": "error",
      "better-react-hook-form/no-unstable-method-in-deps": "error",
    };
    expect(flatConfigs.recommended[0].rules).toEqual(recommended);
    expect(flatConfigs.strict[0].rules).toEqual({
      ...recommended,
      ...strictOnly,
    });
    expect(flatConfigs.recommendedV8[0].rules).toEqual(v8Rules);
    expect(flatConfigs.recommendedV8[0].settings).toEqual({
      "better-react-hook-form": { reactHookFormVersion: "8" },
    });
    expect(flatConfigs.strictV8[0].rules).toEqual({
      ...v8Rules,
      ...strictOnly,
    });
    expect(flatConfigs.strictV8[0].settings).toEqual({
      "better-react-hook-form": { reactHookFormVersion: "8" },
    });
    for (const name of [
      "no-register-rules-with-resolver",
      "no-form-mutation-during-render",
      "no-inline-resolver-schema",
      "no-register-prop-override",
      "no-direct-fields-mutation",
      "no-watch-in-event-handler",
      "no-set-value-whole-field-array",
      "no-form-provider-methods-prop",
      "no-controller-prop-override",
      "no-get-values-in-render",
      "no-is-valid-with-on-submit",
      "no-deprecated-devtools-import",
      "no-bare-use-watch",
    ]) {
      const id = `better-react-hook-form/${name}`;
      expect(rules).toHaveProperty(name);
      for (const preset of [
        "recommended",
        "strict",
        "recommendedV8",
        "strictV8",
      ] as const) {
        expect(flatConfigs[preset][0].rules).not.toHaveProperty(id);
      }
      expect(flatConfigs.all[0].rules?.[id]).toBe("error");
    }
    expect(Object.values(flatConfigs.all[0].rules!)).toEqual(
      ruleRegistry.map(() => "error"),
    );
  });
  it("lints TSX through the recommended flat preset", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [
        ...flatConfigs.recommended,
        {
          files: ["**/*.tsx"],
          languageOptions: {
            parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
        },
      ],
    });
    const [result] = await eslint.lintText(
      `import {useForm} from 'react-hook-form';const {register}=useForm();register('x',{valueAsNumber:true,valueAsDate:true});`,
      { filePath: "example.tsx" },
    );
    expect(result.messages.map((m) => m.ruleId)).toEqual([
      "better-react-hook-form/no-conflicting-value-transforms",
    ]);
  });
  it("lints RHF v8 semantics through recommendedV8", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [
        ...flatConfigs.recommendedV8,
        {
          files: ["**/*.tsx"],
          languageOptions: {
            parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
        },
      ],
    });
    const [valid] = await eslint.lintText(
      `import {useFieldArray} from 'react-hook-form';function Form(){const {fields,append}=useFieldArray({name:'tags'});append(null);return fields.map(f=><input key={f.key}/>);}`,
      { filePath: "valid.tsx" },
    );
    expect(valid.messages).toEqual([]);
    const [invalid] = await eslint.lintText(
      `import {useEffect} from 'react';import {useFieldArray,useForm} from 'react-hook-form';function Form(){const {register,watch}=useForm();const {fields}=useFieldArray({name:'items',keyName:'customId'});useEffect(()=>{watch(()=>{});},[register]);return fields.map(f=><input key={f.id}/>);}`,
      { filePath: "invalid.tsx" },
    );
    expect(
      invalid.messages
        .map(({ ruleId, severity }) => ({ ruleId, severity }))
        .sort((a, b) => a.ruleId!.localeCompare(b.ruleId!)),
    ).toEqual([
      {
        ruleId: "better-react-hook-form/no-deprecated-watch-callback",
        severity: 2,
      },
      {
        ruleId: "better-react-hook-form/no-removed-field-array-key-name",
        severity: 2,
      },
      {
        ruleId: "better-react-hook-form/no-unstable-method-in-deps",
        severity: 2,
      },
      {
        ruleId: "better-react-hook-form/usefieldarray-require-field-id-key",
        severity: 2,
      },
    ]);
  });
  it("accepts supported watch and formState usage", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfigs.recommended,
    });
    const [result] = await eslint.lintText(
      `import {useForm} from 'react-hook-form';const {watch,formState}=useForm({values:{},shouldUnregister:true});watch('x');console.log(formState.isSubmitting);`,
      { filePath: "example.js" },
    );
    expect(result.messages).toEqual([]);
  });
  it("lints both v8 errors and strict warnings through strictV8", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [
        ...flatConfigs.strictV8,
        {
          files: ["**/*.tsx"],
          languageOptions: {
            parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
        },
      ],
    });
    const [invalid] = await eslint.lintText(
      `import {useEffect} from 'react';import {useForm} from 'react-hook-form';function Form(){const {register,watch}=useForm();watch();useEffect(()=>{register('a');},[register]);return null;}`,
      { filePath: "strict-v8.tsx" },
    );
    expect(
      invalid.messages
        .map(({ ruleId, severity }) => ({ ruleId, severity }))
        .sort((a, b) => a.ruleId!.localeCompare(b.ruleId!)),
    ).toEqual([
      { ruleId: "better-react-hook-form/no-bare-watch", severity: 1 },
      {
        ruleId: "better-react-hook-form/no-unstable-method-in-deps",
        severity: 2,
      },
    ]);
  });
  it("applies importSources and customHooks settings across rules", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [
        ...flatConfigs.all,
        {
          files: ["**/*.tsx"],
          settings: {
            "better-react-hook-form": {
              importSources: ["@acme/forms"],
              customHooks: { useForm: ["useAppForm"] },
            },
          },
          languageOptions: {
            parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
        },
      ],
    });
    const [result] = await eslint.lintText(
      `import {Controller} from '@acme/forms';import {useAppForm} from './hooks';function Form(){const {register}=useAppForm();return <Controller name='a' render={({field})=><input {...field} {...register('a')}/>}/>;}`,
      { filePath: "custom.tsx" },
    );
    expect(result.messages.map((m) => m.ruleId)).toEqual([
      "better-react-hook-form/no-double-register",
    ]);
  });
});
