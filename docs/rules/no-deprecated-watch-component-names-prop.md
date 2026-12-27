# better-react-hook-form/no-deprecated-watch-component-names-prop

📝 Disallow the deprecated names prop on Watch and require name instead.

💼 This rule is enabled in the following configs: 🌐 `all`, 8️⃣ `recommendedV8`, 🛡️ `strictV8`.

🔧 This rule is automatically fixable by the [`--fix` CLI option](https://eslint.org/docs/latest/user-guide/command-line-interface#--fix).

<!-- end auto-generated rule header -->

The `names` prop on `<Watch>` is deprecated in React Hook Form v7 and removed in v8. Use `name` instead.

## Rule details

Incorrect:

```tsx
import { Watch } from "react-hook-form";

const view = (
  <Watch
    names={["firstName", "lastName"]}
    render={([a, b]) => (
      <span>
        {a}
        {b}
      </span>
    )}
  />
);
```

Correct:

```tsx
import { Watch } from "react-hook-form";

const view = (
  <Watch
    name={["firstName", "lastName"]}
    render={([a, b]) => (
      <span>
        {a}
        {b}
      </span>
    )}
  />
);
```

Valid edge case:

```tsx
import { Watch } from "react-hook-form";

const props = {} as Record<string, unknown>;
const view = <Watch {...props} render={(v) => <span>{String(v)}</span>} />;
```

## Limitations and fixes

Detects `names` on JSX `<Watch>` elements imported from `react-hook-form` (including namespace imports and local aliases), whether passed directly or via a known local spread object. An automatic fix renames `names` to `name` only when `names` is a direct attribute and `name` is provably absent (neither provided directly nor hidden behind an unknown spread).

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF usewatch](https://react-hook-form.com/docs/usewatch)
- [RHF v8 prerelease](https://github.com/react-hook-form/react-hook-form/releases/tag/v8.0.0-beta.6)
