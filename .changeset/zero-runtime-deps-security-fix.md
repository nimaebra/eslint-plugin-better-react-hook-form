---
"eslint-plugin-better-react-hook-form": patch
---

Remove the runtime `@typescript-eslint/utils` dependency by replacing its two helper calls with zero-dependency local implementations, eliminating transitive production security advisories (`cross-spawn`, `minimatch`, `semver`) for consumers.

This is the first npm publication to include the three opt-in correctness rules introduced in `1.1.0`: `no-undefined-set-value`, `no-undefined-controller-on-change`, and `no-duplicate-usefieldarray`.
