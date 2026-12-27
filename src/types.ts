import type { Linter, ESLint } from "eslint";

export type ReactHookFormVersion = "7" | "8";

export type CustomHookTarget =
  | "useForm"
  | "useFormContext"
  | "useController"
  | "useFieldArray"
  | "useFormState"
  | "useWatch"
  | "createFormControl";

export interface BetterReactHookFormSettings {
  reactHookFormVersion?: ReactHookFormVersion | 7 | 8;
  importSources?: readonly string[];
  customHooks?: Partial<Record<CustomHookTarget, readonly string[]>>;
}

export type PresetName =
  "recommended" | "strict" | "all" | "recommendedV8" | "strictV8";
export type RuleModule = NonNullable<ESLint.Plugin["rules"]>[string];
export type FlatConfigMap = Record<PresetName, Linter.Config[]>;
export interface BetterReactHookFormPlugin extends ESLint.Plugin {
  meta: { name: string; namespace: string; version: string };
  rules: Record<string, RuleModule>;
  configs: FlatConfigMap;
  flatConfigs: FlatConfigMap;
}
