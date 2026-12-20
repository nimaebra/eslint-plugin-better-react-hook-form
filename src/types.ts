import type { Linter, ESLint } from "eslint";

export type PresetName = "recommended" | "strict" | "all" | "recommendedV8";
export type RuleModule = NonNullable<ESLint.Plugin["rules"]>[string];
export type FlatConfigMap = Record<PresetName, Linter.Config[]>;
export interface BetterReactHookFormPlugin extends ESLint.Plugin {
  meta: { name: string; namespace: string; version: string };
  rules: Record<string, RuleModule>;
  configs: FlatConfigMap;
  flatConfigs: FlatConfigMap;
}
