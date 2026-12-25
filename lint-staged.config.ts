import type { Configuration } from "lint-staged";

const config: Configuration = {
  "*.{ts,mts,cts,js,mjs,cjs}": [
    "eslint --fix --no-warn-ignored",
    "prettier --write",
  ],
  "*.{json,md,yml,yaml}": ["prettier --write"],
};

export default config;
