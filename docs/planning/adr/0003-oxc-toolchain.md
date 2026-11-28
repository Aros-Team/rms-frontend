# 0003 — Lint TypeScript with Oxlint + tsgolint, format with Oxfmt

- **Status:** accepted (reconstructed from the code on 2026-11-28)
- **Date:** 2026-11-28
- **Activity:** was implemented as one commit before the harness migration
- **Deciders:** project owner

## Context

The type-aware ESLint pass (`recommendedTypeChecked` + `strictTypeChecked` +
`stylisticTypeChecked` with `projectService`) took **26.7 s** on this repository
and 27.1 s with `--fix`, on a codebase that changes many times a day. The slowest
rules were all type-aware: `no-unsafe-assignment`, `no-misused-promises`,
`no-floating-promises` (52% of the run). Angular templates accounted for only
2.4 s, and there was no formatter at all.

## Decision

1. Lint TypeScript with **Oxlint** running the Go `tsgolint` backend
   (`oxlint-tsgolint`), migrated from the ESLint config with
   `@oxlint/migrate --type-aware`. The Angular selector/lifecycle rules run as an
   Oxlint `jsPlugin`; the Chart.js import guard is preserved.
2. Keep **ESLint for Angular templates only** (`**/*.html`): Oxlint has no
   template linting yet (`oxc-project/oxc#15761`), so `no-inline-styles` and the
   template accessibility rules stay there.
3. Format with **Oxfmt** (100 columns, single quotes, `angular-html` association),
   replacing the absent formatter.
4. `tsconfig` drops `baseUrl` in favour of `./src/...` paths and declares
   `rootDir`, both required by the TypeScript 7 based backend.

Measured result: `lint:check` 26.7 s → 5.2 s; `lint --fix` 27.1 s → 6.6 s;
`format:check` 3.2 s on 887 files.

## Alternatives considered

| Alternative                         | Why not                                                          |
| ----------------------------------- | ---------------------------------------------------------------- |
| Keep ESLint and add `--cache` only  | 1.6 s warm, but 30 s on CI and no formatter                      |
| Replace ESLint entirely with Oxlint | Loses Angular template linting; a11y would be unguarded          |
| Biome                               | Same template gap; its type inference is its own engine          |
| Prettier for formatting             | Requires the JavaScript parser; Oxfmt does the same job in 0.4 s |

## Consequences

- **Positive:** the edit loop is seconds; the formatter exists; one config per
  concern.
- **Negative:** two linters to keep aligned; `tsgolint` is stricter than
  `typescript-eslint` in two rules (`no-unnecessary-type-assertion`,
  `no-meaningless-void-operator`), which are off until the code catches up;
  Oxlint `jsPlugins` are still alpha.
- **Follow-up:** revisit the two disabled rules when tsgolint's behaviour settles;
  adopt `oxlint --type-aware` for `.spec.ts` only if the cost stays under 10 s.

## References

- `docs/planning/stack.md` — tooling table.
- `docs/harness/verification.md` — gate commands and costs.
- `.oxlintrc.json`, `.oxfmtrc.json`, `eslint.config.js`.
- Related ADRs: 0001.
