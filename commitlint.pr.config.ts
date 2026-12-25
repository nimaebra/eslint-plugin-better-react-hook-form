import type { UserConfig } from "@commitlint/types";
import baseConfig from "./commitlint.config.js";

const config: UserConfig = {
  ...baseConfig,
  defaultIgnores: false,
};

export default config;
