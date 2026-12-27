# better-react-hook-form/no-deprecated-devtools-import

📝 Disallow importing from the legacy @hookform/devtools package in favor of react-hook-form/devtools.

💼 This rule is enabled in the 🌐 `all` config.

💡 This rule is manually fixable by [editor suggestions](https://eslint.org/docs/latest/use/core-concepts#rule-suggestions).

<!-- end auto-generated rule header -->

React Hook Form v8 builds DevTools directly into the core package under `react-hook-form/devtools`, replacing the separate `@hookform/devtools` package.

## Rule details

Incorrect:

```tsx
import { DevTool } from "@hookform/devtools";

export { DevTool };
```

Correct:

```tsx
import { DevTool } from "react-hook-form/devtools";

export { DevTool };
```

Valid edge case:

```tsx
import { zodResolver } from "@hookform/resolvers/zod";

export { zodResolver };
```

## Limitations and fixes

Optional rule (opt-in and enabled in `all`; disabled in `recommended`, `strict`, `recommendedV8`, and `strictV8`). Reports static `import` and `export ... from` declarations targeting `@hookform/devtools`. Offers an editor suggestion to replace `@hookform/devtools` with `react-hook-form/devtools` while preserving the original quote style. No automatic fix is applied because migrating also requires updating dependencies and ensuring your React Hook Form version provides `react-hook-form/devtools`.

No type information is required.

## Sources

- [RHF v8 migration guide](https://react-hook-form.com/migrate-v7-to-v8)
- [RHF releases](https://github.com/react-hook-form/react-hook-form/releases)
