export type ReactHookFormVersion = "7" | "8";

/**
 * Resolve the configured React Hook Form major version from ESLint shared settings.
 * Defaults to "7" when omitted or invalid.
 */
export function getReactHookFormVersion(
  settings: Readonly<Record<string, unknown>> | undefined,
): ReactHookFormVersion {
  const pluginSettings = settings?.["better-react-hook-form"];
  if (
    !pluginSettings ||
    typeof pluginSettings !== "object" ||
    Array.isArray(pluginSettings)
  ) {
    return "7";
  }
  const raw = (pluginSettings as Record<string, unknown>).reactHookFormVersion;
  if (raw === 8) return "8";
  if (typeof raw === "string" && /^8(?:\.|$)/.test(raw.trim())) return "8";
  return "7";
}
