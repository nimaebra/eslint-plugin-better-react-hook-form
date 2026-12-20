import packageJson from "../package.json";
import { createFlatConfigs } from "./configs/index.js";
import { rules as internalRules } from "./rules/registry.js";
import type { BetterReactHookFormPlugin } from "./types.js";

const plugin = {
  meta: {
    name: packageJson.name,
    namespace: "better-react-hook-form",
    version: packageJson.version,
  },
  rules: internalRules,
  configs: {},
} as unknown as BetterReactHookFormPlugin;
export const flatConfigs = createFlatConfigs(plugin);
plugin.flatConfigs = flatConfigs;
plugin.configs = flatConfigs;
export const configs = plugin.configs;
export const rules: BetterReactHookFormPlugin["rules"] = plugin.rules;
export default plugin;
