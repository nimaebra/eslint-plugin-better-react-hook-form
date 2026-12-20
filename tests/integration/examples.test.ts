import { describe, it, expect } from "vitest";
import { ESLint } from "eslint";
import { resolve } from "node:path";
import parser from "@typescript-eslint/parser";
import cases from "../../examples/rule-cases.json";
import { pathToFileURL } from "node:url";
import type { BetterReactHookFormPlugin } from "../../src/types.js";
const {
  flatConfigs,
  rules,
}: Pick<BetterReactHookFormPlugin, "flatConfigs" | "rules"> = await import(
  pathToFileURL(resolve("dist/index.mjs")).href
);

describe("every built rule through each preset", () => {
  it("has consumer fixtures for every exported rule", () => {
    expect(Object.keys(cases).sort()).toEqual(Object.keys(rules).sort());
  });
  for (const preset of [
    "recommended",
    "strict",
    "all",
    "recommendedV8",
  ] as const) {
    for (const extension of ["jsx", "tsx"]) {
      for (const [name, fixture] of Object.entries(cases)) {
        it(`${preset} ${extension}: ${name}`, async () => {
          const eslint = new ESLint({
            overrideConfigFile: true,
            overrideConfig: [
              ...flatConfigs[preset],
              {
                files: ["**/*.{jsx,tsx}"],
                languageOptions: {
                  ...(extension === "tsx" ? { parser } : {}),
                  parserOptions: { ecmaFeatures: { jsx: true } },
                },
              },
            ],
          });
          if (
            preset === "recommendedV8" &&
            name === "usefieldarray-require-field-id-key"
          ) {
            const [valid] = await eslint.lintText(
              fixture.valid.replace("field.id", "field.key"),
              { filePath: `valid.${extension}` },
            );
            expect(valid.messages).toEqual([]);
            const [invalid] = await eslint.lintText(fixture.valid, {
              filePath: `invalid.${extension}`,
            });
            expect(
              invalid.messages.map(({ ruleId, severity }) => ({
                ruleId,
                severity,
              })),
            ).toEqual([
              { ruleId: `better-react-hook-form/${name}`, severity: 2 },
            ]);
            return;
          }
          const validCode =
            preset === "recommendedV8" &&
            name === "no-should-unregister-in-field-array"
              ? fixture.valid.replace("f.id", "f.key")
              : fixture.valid;
          const invalidCode =
            preset === "recommendedV8" &&
            name === "no-should-unregister-in-field-array"
              ? fixture.invalid.replace("f.id", "f.key")
              : fixture.invalid;
          const [valid] = await eslint.lintText(validCode, {
            filePath: `valid.${extension}`,
          });
          expect(valid.messages).toEqual([]);
          const [invalid] = await eslint.lintText(invalidCode, {
            filePath: `invalid.${extension}`,
          });
          const id = `better-react-hook-form/${name}`;
          const severity = flatConfigs[preset][0].rules?.[id];
          expect(
            invalid.messages.map(({ ruleId, severity }) => ({
              ruleId,
              severity,
            })),
          ).toEqual(
            severity
              ? [{ ruleId: id, severity: severity === "warn" ? 1 : 2 }]
              : [],
          );
        });
      }
    }
  }
});

describe("built package examples", () => {
  for (const directory of ["flat", "typescript", "v8"]) {
    it(`lints ${directory} fixtures through the built plugin`, async () => {
      const eslint = new ESLint({
        cwd: resolve(`examples/${directory}`),
        overrideConfigFile: resolve(`examples/${directory}/eslint.config.mjs`),
      });
      const results = await eslint.lintFiles(["src/*"]);
      const valid = results.find((result) =>
        /\/valid\./.test(result.filePath),
      )!;
      const invalid = results.find((result) =>
        /\/invalid\./.test(result.filePath),
      )!;
      expect(valid.messages).toEqual([]);
      expect(invalid.messages.map((message) => message.ruleId)).toEqual([
        directory === "flat"
          ? "better-react-hook-form/no-conflicting-value-transforms"
          : directory === "typescript"
            ? "better-react-hook-form/no-undefined-controller-default-value"
            : "better-react-hook-form/usefieldarray-require-field-id-key",
      ]);
    });
  }
});

describe("recommendedV8 preset", () => {
  for (const extension of ["jsx", "tsx"]) {
    it(`applies v8 rules and primitive field-array semantics in ${extension}`, async () => {
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: [
          ...flatConfigs.recommendedV8,
          {
            files: ["**/*.{jsx,tsx}"],
            languageOptions: {
              ...(extension === "tsx" ? { parser } : {}),
              parserOptions: { ecmaFeatures: { jsx: true } },
            },
          },
        ],
      });
      const [valid] = await eslint.lintText(
        `import {Watch,useFieldArray} from 'react-hook-form';function Form(){const {fields,append}=useFieldArray({name:'tags'});append(null);return <><Watch name={['a']} render={([a])=><span>{a}</span>}/>{fields.map(f=><input key={f.key}/>)}</>;}`,
        { filePath: `v8-valid.${extension}` },
      );
      expect(valid.messages).toEqual([]);
      const [invalid] = await eslint.lintText(
        `import {useEffect} from 'react';import {Watch,useFieldArray,useForm} from 'react-hook-form';function Form(){const {register,watch}=useForm();const {fields}=useFieldArray({name:'items',keyName:'customId'});useEffect(()=>{watch(()=>{});},[register]);return <><Watch names={['a']} render={([a])=><span>{a}</span>}/>{fields.map(f=><input key={f.id}/>)}</>;}`,
        { filePath: `v8-invalid.${extension}` },
      );
      expect(invalid.messages.map((m) => m.ruleId).sort()).toEqual([
        "better-react-hook-form/no-deprecated-watch-callback",
        "better-react-hook-form/no-deprecated-watch-component-names-prop",
        "better-react-hook-form/no-removed-field-array-key-name",
        "better-react-hook-form/no-unstable-method-in-deps",
        "better-react-hook-form/usefieldarray-require-field-id-key",
      ]);
    });
  }
});

it("lints JSX and TSX with every README flat-config recipe", async () => {
  const { readFileSync } = await import("node:fs");
  const markdown = readFileSync("README.md", "utf8");
  const snippets = [...markdown.matchAll(/```(js|cjs)\n([\s\S]*?)```/g)].filter(
    (match) =>
      match[2].includes('"eslint-plugin-better-react-hook-form"') &&
      (match[2].includes("export default") ||
        match[2].includes("module.exports")),
  );
  expect(snippets).toHaveLength(5);
  for (const [, language, snippet] of snippets) {
    let source = snippet
      .replaceAll(
        '"eslint-plugin-better-react-hook-form"',
        JSON.stringify(
          language === "cjs"
            ? resolve("dist/index.cjs")
            : pathToFileURL(resolve("dist/index.mjs")).href,
        ),
      )
      .replaceAll(
        '"typescript-eslint"',
        JSON.stringify(import.meta.resolve("typescript-eslint")),
      );
    if (language === "cjs")
      source = `import {createRequire} from 'node:module';const require=createRequire(${JSON.stringify(pathToFileURL(resolve("README.md")).href)});const module={exports:{}};\n${source}\nexport default module.exports;`;
    const { default: config } = await import(
      `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
    );
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: config,
    });
    const filePath = snippet.includes("tseslint")
      ? "fixtures/example.tsx"
      : "fixtures/example.jsx";
    const valid = `import {useForm} from 'react-hook-form';export default function Form(){const {register}=useForm();return <input {...register('users.0.name')}/>;}`;
    const [result] = await eslint.lintText(valid, { filePath });
    expect(result.messages).toEqual([]);
    const [invalid] = await eslint.lintText(
      valid.replace("users.0.name", "users[0].name"),
      { filePath },
    );
    expect(invalid.messages.map((message) => message.ruleId)).toEqual([
      "better-react-hook-form/no-register-bracket-syntax",
    ]);
  }
});

describe("published rule documentation examples", () => {
  for (const name of Object.keys(rules)) {
    it(`checks the incorrect and correct examples for ${name}`, async () => {
      const { readFileSync } = await import("node:fs");
      const markdown = readFileSync(`docs/rules/${name}.md`, "utf8");
      const examples = [
        ...markdown.matchAll(
          /(Incorrect|Correct|Valid edge case):\n\n```tsx\n([\s\S]*?)```/g,
        ),
      ];
      expect(examples.some((example) => example[1] === "Incorrect")).toBe(true);
      expect(examples.some((example) => example[1] === "Correct")).toBe(true);
      const id = `better-react-hook-form/${name}`;
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: {
          files: ["**/*.tsx"],
          languageOptions: { parser },
          plugins: { "better-react-hook-form": { rules } },
          rules: { [id]: "error" },
        },
      });
      for (const [, kind, source] of examples) {
        const [result] = await eslint.lintText(source, {
          filePath: "documentation.tsx",
        });
        expect(result.messages.map((message) => message.ruleId)).toEqual(
          kind === "Incorrect" ? [id] : [],
        );
      }
    });
  }
});
