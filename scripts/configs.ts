import { readFileSync, writeFileSync } from "node:fs";
import prettier from "prettier";
import { ruleRegistry, presetRules } from "../src/rules/registry.js";
import { presetNames } from "../src/configs/index.js";

const content = await prettier.format(
  [
    "# Configuration presets",
    "",
    "All presets are ESLint 10 flat-config arrays exposed on both `plugin.flatConfigs` and `plugin.configs`.",
    "",
    '`recommended` targets React Hook Form v7 correctness. `strict` adds subscription, lifecycle, and sequencing warnings on top of `recommended`. `recommendedV8` targets React Hook Form v8 (sets `settings["better-react-hook-form"].reactHookFormVersion` to `"8"`, enables the three v8 migration rules, and escalates `no-deprecated-watch-callback` to an error). `strictV8` combines `recommendedV8` with `strict`\'s subscription, lifecycle, and sequencing warnings. `all` enables every rule as an error.',
    "",
    `| Rule | ${presetNames.join(" | ")} |`,
    `| :--- | ${presetNames.map(() => ":---").join(" | ")} |`,
    ...[...ruleRegistry]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        ({ name }) =>
          `| [${name}](rules/${name}.md) | ${presetNames.map((p) => presetRules(p)[`better-react-hook-form/${name}`] ?? "off").join(" | ")} |`,
      ),
    "",
  ].join("\n"),
  { ...(await prettier.resolveConfig("docs/configs.md")), parser: "markdown" },
);
if (process.argv.includes("--check")) {
  if (readFileSync("docs/configs.md", "utf8") !== content)
    throw new Error("Run pnpm docs:build to update preset documentation.");
  for (const { name, rule, recommended } of ruleRegistry) {
    if (rule.meta.docs?.recommended !== !!recommended)
      throw new Error(`${name}: recommended metadata disagrees with registry`);
    if (
      !readFileSync(`docs/rules/${name}.md`, "utf8").includes(
        `# better-react-hook-form/${name}`,
      )
    )
      throw new Error(`${name}: missing rule documentation`);
  }
} else writeFileSync("docs/configs.md", content);
