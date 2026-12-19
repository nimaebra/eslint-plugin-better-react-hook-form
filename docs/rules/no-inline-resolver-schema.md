# better-react-hook-form/no-inline-resolver-schema

📝 Disallow constructing static validation schemas inline inside useForm({ resolver }).

💼 This rule is enabled in the 🌐 `all` config.

<!-- end auto-generated rule header -->

Constructing a static validation schema inline inside `useForm({ resolver: zodResolver(z.object(...)) })` recreates the schema on every render. Hoisting it outside the component avoids repeated allocations while keeping runtime behavior identical.

## Rule details

Incorrect:

```tsx
import { useForm } from "react-hook-form";

function Form() {
  const form = useForm({
    resolver: zodResolver(z.object({ name: z.string() })),
  });
  return null;
}
```

Correct:

```tsx
import { useForm } from "react-hook-form";

const schema = z.object({ name: z.string() });

function Form() {
  const form = useForm({
    resolver: zodResolver(schema),
  });
  return null;
}
```

Valid edge case:

```tsx
import { useForm } from "react-hook-form";

function Form({ minLength }: { minLength: number }) {
  const form = useForm({
    resolver: zodResolver(z.object({ name: z.string().min(minLength) })),
  });
  return null;
}
```

## Limitations and fixes

Optional performance rule (opt-in and enabled in `all`; disabled in `recommended` and `strict`). Reports direct resolver factory calls (names ending in `Resolver`) inside a function body whose first argument is a `CallExpression` that does not reference any variable or parameter declared inside that function. Schemas referencing props, state, or local variables, `useMemo()` wrappers, module-level `useForm()` calls, and unknown spreads are skipped. No automatic fix hoists schema declarations.

All analysis is local to a file and resolves lexical bindings. Uncertain relationships are skipped. No type information is required.

## Sources

- [RHF useForm resolver](https://react-hook-form.com/docs/useform)
