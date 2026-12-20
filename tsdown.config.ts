import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  target: "node22",
  tsconfig: "tsconfig.build.json",
  deps: {
    neverBundle: [
      "eslint",
      "react-hook-form",
      "@typescript-eslint/utils",
      "typescript",
    ],
  },
  outExtensions: ({ format }) => ({
    js: format === "cjs" ? ".cjs" : ".mjs",
    dts: format === "cjs" ? ".d.cts" : ".d.ts",
  }),
});
