# 0001 — Adopt the two-stage harness

- **Status:** accepted
- **Date:** 2026-11-28
- **Activity:** harness migration (pre-development)
- **Deciders:** project owner

## Context

The repository used a single-stage harness (`scripts/harness.js`, 262 lines, eight
sequential sections): an `activities.json` with typed activities and per-task
verification levels, an `implementation-reviewer` agent run per activity, no
written foundation, no stage concept and no backlog. Three costs followed:

- review was a full agent run (91–104 s in the canonical repo) that still did not
  carry the user's judgment;
- TDD was applied to requirements that were not understood yet;
- the docs (architecture, conventions, verification) described product facts,
  harness policy and rules in the same place, and drifted from the code.

The codebase already exists. The foundation has to be reconstructed from it, not
invented.

## Decision

Adopt the two-stage harness:

1. **PLANNING** produces `docs/planning/**`, the C4 and sequence diagrams, the
   ADRs and a coarse `BACKLOG.md`. No code, no tests, no build.
2. **DEVELOPMENT** derives activities from the selected story only, schedules
   them into parallel batches by `dependsOn` + `touches`, documents first
   (ADR + docstrings), applies TDD inside the story, and closes only with recorded
   user approval.
3. Compodoc is mandatory; generated output is build output (`docs/generated/`,
   git-ignored).
4. The `harness-guard` plugin enforces the planning lock, batch claims and write
   scope.
5. This repository's product facts move to `docs/planning/`; `docs/harness/`
   describes only the harness.

## Alternatives considered

| Alternative                                 | Why not                                                    |
| ------------------------------------------- | ---------------------------------------------------------- |
| Keep the old harness and add planning docs  | The old levels and reviewer survive; two workflows compete |
| Adopt the model only for new modules        | The inconsistency becomes permanent                        |
| Keep the reviewer agent as a second opinion | Costs a full run and is not the user's verdict             |

## Consequences

- **Positive:** one source of truth per question (stage, plan, work, proof);
  parallel batches; review is the user's, at two checkpoints.
- **Negative:** the foundation must be reconstructed before any new work; 523
  exported symbols have no docstring yet, so the docblock gate starts with a
  baseline.
- **Follow-up:** burn down `docs/harness/docblock-baseline.txt`; refresh the
  Playwright baselines that predate the current grid; keep the planning docs true
  as stories change them.

## References

- `docs/harness/architecture.md` — how the harness works.
- `docs/harness/verification.md` — gates and commands.
- `docs/planning/architecture.md` — product architecture.
- Related ADRs: 0003 (toolchain that makes the gates cheap).
