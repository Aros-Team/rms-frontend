# Backlog

> User stories live here. Coarse: a want, the value behind it, and the acceptance
> bullets already known. Open questions are expected.
>
> The orchestrator derives activities and tasks from a story **only after it is
> picked**. Do not pre-decompose the whole backlog.
>
> Status: `pending` | `active` | `awaiting-approval` | `done` | `dropped`
> Exactly one story may be `active` at a time.

---

## US-001 — Prove the weekly schedule calendar

- status: pending
- value: the calendar shipped without tests for its defining behaviour (lanes,
  closed days) and its screenshots predate the drag-editing rewrite, so a
  regression would pass the gates silently.
- acceptance:
  - lane stacking (`top`, `trackHeight`) is asserted for overlapping shifts;
  - closed days and days without shifts render their explicit state;
  - the hour axis and bar geometry are covered for a partial-day shift;
  - `schedules` / `schedules-shifts` visual baselines are regenerated against the
    current code and the reason is recorded;
  - targeted vitest and the full harness are green.
- open questions:
  - regenerate baselines with a seeded PREPARATION/BAR token, or add a
    `webServer` block to Playwright so the suite can generate its own session?

---

## US-002 — Burn down the docblock baseline

- status: pending
- value: Compodoc publishes docstrings; 523 exported symbols have none, so the
  generated documentation is hollow and the gate is only really guarding new
  code.
- acceptance:
  - `docs/harness/docblock-baseline.txt` shrinks in ordered batches (core →
    shared → areas) with no growth;
  - every completed batch leaves `npm run docs:gen` and
    `node scripts/check-docblocks.mjs` green;
  - the ADR/conventions policy is unchanged: docstrings, not markdown specs.
- open questions:
  - is the goal zero, or zero for new code plus a documented floor for legacy
    screens that are about to be rewritten?

---

## US-003 — Make the API contract publishable again

- status: pending
- value: `/v3/api-docs` still publishes flat payloads and numeric money while the
  runtime wraps responses in `{data}` and sends `{amount,currency}`; the frontend
  compensates with adapters and `contract:shapes` cannot be trusted.
- acceptance:
  - the backend team regenerates the spec with the envelope and the money shape;
  - `npm run contract:shapes` passes against a running API without flags;
  - `envelopeInterceptor` and the money adapters stay (rollback-safe) but the
    drift note in `docs/planning/contracts.md` is removed;
  - the translation of ProblemDetail `detail` stays user-facing and Spanish.
- open questions:
  - who owns the spec regeneration, and when is the next backend release?
  - blockable in this repo? No — it is external; the frontend half is
    documentation and a passing gate.

---

## US-004 — Put the browser suites in CI

- status: pending
- value: Playwright (smoke, a11y, visual) only runs on a developer machine, so
  accessibility and layout regressions reach `dev` unnoticed.
- acceptance:
  - CI starts the app (or a preview build) and runs the smoke + a11y suites;
  - visual diffs run on demand or on a label, with baselines fetched from the
    repository;
  - a failing a11y suite blocks the merge;
  - the workflow documents required secrets and seeded roles.
- open questions:
  - run against a preview deployment or a containerised API stub?
  - are the role tokens stable enough for CI, or do they need a seeding job?

---

## US-005 — Debt that is not a feature

- status: pending
- value: remove code the product does not use, so the tree matches the docs and
  onboarding stops following dead ends.
- acceptance:
  - `@features/*` is removed from `tsconfig.json` (the folder does not exist);
  - `docs/analytics-decisions.md` and the analytics OpenAPI note stop pointing at
    the removed v1 docs and describe the current contract;
  - Compodoc's ~50 s cost is reviewed (drop to story close, or replace);
  - `npm run verify:ui` reflects the gates that actually run.
- open questions:
  - keep `docs/DESIGN.md` as the design authority and delete `docs/testing.md`
    once its spec-header rule lives in `docs/harness/testing.md`?

---

## How to add a story

1. Append a `## US-00N — Title` section.
2. Fill `status`, `value`, `acceptance` and `open questions`.
3. Do not write activities or tasks here; that is the orchestrator's job.
