# CHECKPOINTS — Final State Evaluation

> Judge the destination, not the path. A human or an agent should be able to
> decide whether the project is healthy from these boxes.

## C1 — Stage is coherent

- [ ] `.harness/state.json` has `planning` or `development`.
- [ ] If `development`: `startedAt` and `approvedBy` are set.
- [ ] No command was used to return to planning.
- [ ] Planning artifacts exist and are not placeholders.

## C2 — The work registry is honest

- [ ] `BACKLOG.md` parses; statuses are valid.
- [ ] At most one story is `active` and one is `awaiting-approval`.
- [ ] Every activity has a `storyId` that exists in the backlog.
- [ ] `dependsOn` has no cycles and no cross-story edges.
- [ ] Every activity has `touches` and at least one task.
- [ ] No activity exists for a story that was never selected.

## C3 — Execution respected the protocol

- [ ] Every activity was claimed before editing.
- [ ] A batch of N ran with N executors.
- [ ] No file outside the batch's `touches` changed (the plugin enforces the
      individual activity's scope at edit time).
- [ ] Activity verification ran after the executor returned, not concurrently.
- [ ] State files were written only by the orchestrator, between batches.

## C4 — Documentation is real

- [ ] Every **new or changed** exported symbol has a docstring
      (`node scripts/check-docblocks.mjs` green; the baseline did not grow).
- [ ] The documentation generator runs: `npm run docs:gen`.
- [ ] Generated output (`docs/generated/`) is not edited or committed.
- [ ] Every decision taken has an ADR, indexed and numbered.
- [ ] `docs/planning/architecture.md` and the C4/sequence diagrams match reality.
- [ ] `docs/planning/contracts.md` matches the contract tests and the live API.

## C5 — Verification is honest

- [ ] `npm run harness:fast` is green.
- [ ] The story gate was run once for evidence and once after approval.
- [ ] `npm test` ran the tests it claims to run (187 files / ~1,742 tests).
- [ ] The production build succeeds.
- [ ] No gate was skipped silently; skipped gates printed `[SKIP]`.
- [ ] `node --test scripts/harness-lib.spec.mjs` is green.
- [ ] `npm run format:check` and `npm run lint:check` are green.

## C6 — Closure is real

- [ ] The story is `done` only with a recorded user approval.
- [ ] `progress/history.md` has the story entry with the approval.
- [ ] `activities.json` is cleared or holds the next story's plan.
- [ ] No secrets, credentials, generated output or session state are tracked.
- [ ] No suspicious untracked files.

---

**How to use this file:** go through C1–C6. Any empty box blocks closure. An agent
may prepare the evidence; only the user checks the approval boxes.
