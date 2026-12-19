---
"eslint-plugin-better-react-hook-form": minor
---

Add 12 opt-in React Hook Form correctness, lifecycle, proxy-subscription, and performance rules (all enabled as errors in `all`, preserving existing v1 `recommended` and `strict` presets):

- `no-discarded-handle-submit`
- `no-unsubscribed-subscribe`
- `no-unawaited-trigger`
- `no-unsupported-controller-rules`
- `no-conflicting-form-validation`
- `no-conditional-formstate-read`
- `no-should-unregister-in-field-array`
- `no-reset-in-submit-handler`
- `no-register-rules-with-resolver`
- `no-form-mutation-during-render`
- `no-bare-watch`
- `no-inline-resolver-schema`

Also extract shared `staticString`, `resolveFieldsOrigin`, `isEffectHook`, and `outerExpression` helpers in `src/utils/bindings.ts` with direct unit test coverage, plus executable rule docs for every new rule.
