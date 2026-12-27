import type { Linter, ESLint } from "eslint";
import type { FlatConfigMap, PresetName } from "../types.js";
import { presetRules } from "../rules/registry.js";

export const presetNames: readonly PresetName[] = [
  "recommended",
  "strict",
  "all",
  "recommendedV8",
  "strictV8",
];
export function createFlatConfigs(plugin: ESLint.Plugin): FlatConfigMap {
  return Object.fromEntries(
    presetNames.map((name) => [
      name,
      [
        {
          name: `better-react-hook-form/${name}`,
          plugins: { "better-react-hook-form": plugin },
          rules: presetRules(name),
          ...(name === "recommendedV8" || name === "strictV8"
            ? {
                settings: {
                  "better-react-hook-form": { reactHookFormVersion: "8" },
                },
              }
            : {}),
        } satisfies Linter.Config,
      ],
    ]),
  ) as unknown as FlatConfigMap;
}
