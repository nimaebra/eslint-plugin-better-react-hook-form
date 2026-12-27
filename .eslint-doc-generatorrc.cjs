const prettier = require("prettier");

/** @type {import('eslint-doc-generator').GenerateOptions} */
module.exports = {
  configEmoji: [
    ["recommended", "✅"],
    ["recommendedV8", "8️⃣"],
    ["strictV8", "🛡️"],
  ],
  postprocess: async (content, path) => {
    if (!path.endsWith(".md")) {
      return content;
    }

    const prettierConfig = (await prettier.resolveConfig(path)) ?? {};
    return prettier.format(content, {
      ...prettierConfig,
      parser: "markdown",
    });
  },
};
