# Security policy

The latest published version receives security fixes.

Report vulnerabilities privately to **nimaebra75@gmail.com**. Include affected versions, a minimal reproduction, and the potential impact. Do not open a public issue containing an exploit or credentials.

Relevant issues include unsafe autofixes, denial-of-service behavior while linting, and package supply-chain problems. Report vulnerabilities in React Hook Form or ESLint itself to their respective maintainers.

Release packages are checked in isolated consumers. GitHub OIDC publications use provenance. The [initial 0.1.0 release](https://github.com/nimaebra/eslint-plugin-better-react-hook-form/releases/tag/v0.1.0) was published locally without provenance. Ordinary pushes cannot publish a package.

Run `pnpm security:audit` for the repository audit and `pnpm audit --prod --audit-level=low` for the production portion of the repository lockfile. Starting with the `1.1.1` release preparation, `@typescript-eslint/utils` is no longer a runtime dependency of the published package; the remaining overrides in `pnpm-workspace.yaml` keep transitive development tooling on patched versions (`minimatch`, `cross-spawn`, `semver`, `brace-expansion`, `fast-uri`, `js-yaml`, `source-map-js`). Audit a fresh installation of the release tarball separately because consumers resolve their own dependency tree. [minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249)

The November 6, 2026 review also found a low advisory for `deepmerge` through the development documentation generator. Recheck advisory status before each release. [deepmerge advisory](https://github.com/advisories/GHSA-gcqx-w48m-w2h4)
