import type { SourceCode } from "./ast.js";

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

export interface ResolvedPluginSettings {
  reactHookFormVersion: ReactHookFormVersion;
  importSources: ReadonlySet<string>;
  customHooks: ReadonlyMap<string, CustomHookTarget>;
}

const VALID_CUSTOM_HOOK_TARGETS = new Set<CustomHookTarget>([
  "useForm",
  "useFormContext",
  "useController",
  "useFieldArray",
  "useFormState",
  "useWatch",
  "createFormControl",
]);

const DEFAULT_RESOLVED_SETTINGS: ResolvedPluginSettings = Object.freeze({
  reactHookFormVersion: "7",
  importSources: new Set(["react-hook-form"]),
  customHooks: new Map<string, CustomHookTarget>(),
});

const sourceSettingsMap = new WeakMap<SourceCode, ResolvedPluginSettings>();

function parseVersion(raw: unknown): ReactHookFormVersion {
  if (raw === 8) return "8";
  if (typeof raw === "string" && /^8(?:\.|$)/.test(raw.trim())) return "8";
  return "7";
}

/**
 * Resolve all plugin settings from ESLint shared settings (`settings["better-react-hook-form"]`).
 * Always includes `"react-hook-form"` in `importSources` and ignores malformed values.
 */
export function getPluginSettings(
  settings: Readonly<Record<string, unknown>> | undefined,
): ResolvedPluginSettings {
  const pluginSettings = settings?.["better-react-hook-form"];
  if (
    !pluginSettings ||
    typeof pluginSettings !== "object" ||
    Array.isArray(pluginSettings)
  ) {
    return DEFAULT_RESOLVED_SETTINGS;
  }
  const record = pluginSettings as Record<string, unknown>;
  const reactHookFormVersion = parseVersion(record.reactHookFormVersion);

  const importSources = new Set<string>(["react-hook-form"]);
  if (Array.isArray(record.importSources)) {
    for (const entry of record.importSources) {
      if (typeof entry !== "string") continue;
      const trimmed = entry.trim();
      if (trimmed) importSources.add(trimmed);
    }
  }

  const customHooks = new Map<string, CustomHookTarget>();
  if (
    record.customHooks &&
    typeof record.customHooks === "object" &&
    !Array.isArray(record.customHooks)
  ) {
    for (const [target, names] of Object.entries(
      record.customHooks as Record<string, unknown>,
    )) {
      if (
        !VALID_CUSTOM_HOOK_TARGETS.has(target as CustomHookTarget) ||
        !Array.isArray(names)
      ) {
        continue;
      }
      for (const name of names) {
        if (typeof name !== "string") continue;
        const trimmed = name.trim();
        if (trimmed) customHooks.set(trimmed, target as CustomHookTarget);
      }
    }
  }

  return { reactHookFormVersion, importSources, customHooks };
}

/**
 * Resolve the configured React Hook Form major version from ESLint shared settings.
 * Defaults to "7" when omitted or invalid.
 */
export function getReactHookFormVersion(
  settings: Readonly<Record<string, unknown>> | undefined,
): ReactHookFormVersion {
  return getPluginSettings(settings).reactHookFormVersion;
}

export function setSourceSettings(
  code: SourceCode | undefined,
  settings: Readonly<Record<string, unknown>> | undefined,
): ResolvedPluginSettings {
  const resolved = getPluginSettings(settings);
  if (code) sourceSettingsMap.set(code, resolved);
  return resolved;
}

export function getSourceSettings(code: SourceCode): ResolvedPluginSettings {
  return sourceSettingsMap.get(code) ?? DEFAULT_RESOLVED_SETTINGS;
}
