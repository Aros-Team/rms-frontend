# Harness Architecture

> How the verification harness works. Product architecture lives in
> `docs/planning/architecture.md`.

---

## 1. Two stages, one state file

```text
.harness/state.json
  { "project", "description", "stage", "startedAt", "approvedBy" }
```

- `stage` is `planning` or `development` and moves once.
- `--start-dev --user-approved --by <name>` is the only transition; it re-runs
  the planning gates first.
- Development commands in `planning` exit `[BLOCKED]` instead of running.
- The file is tracked in git: a fresh clone knows where the project stands.

---

## 2. Components

| Component                            | Responsibility                                                  |
| ------------------------------------ | --------------------------------------------------------------- |
| `scripts/harness.mjs`                | CLI: stage, steps, gates, claims, approval, schedule            |
| `scripts/harness-lib.mjs`            | Pure logic: backlog parsing, plan validation, batching, touches |
| `scripts/harness-lib.spec.mjs`       | 17 node:test cases over the pure logic (self-test gate)         |
| `scripts/build_harness.mjs`          | Creates local state and folders only when missing               |
| `.opencode/plugins/harness-guard.js` | Blocks edits: planning lock, incomplete batch, state writes     |
| `.opencode/agent/*.md`               | Orchestrator (state owner) and executor (one activity)          |

The engine spawns gates asynchronously and runs independent ones with
`Promise.all`; only real dependencies are serialized (`contract` after `build`).
Changed-file selection keeps the iteration loop cheap: two changed files mean two
files linted, not the whole tree.

---

## 3. The CLI

| Flag                   | Meaning                                              |
| ---------------------- | ---------------------------------------------------- |
| `--stage`              | print the stage; runs nothing                        |
| `--planning`           | planning gates (docs, backlog, puml, docsgen config) |
| `--start-dev`          | one-way transition; requires `--user-approved --by`  |
| `--schedule`           | compute batches from `dependsOn` + `touches`         |
| `--claim ACT-xx`       | claim an activity of the current batch               |
| `--fast` / `--changed` | iteration gates over changed files                   |
| `--activity ACT-xx`    | iteration + docsgen + docblocks + touches diff       |
| `--story US-xxx`       | full gates + build + tests + docsgen + approval      |
| `--approve-story`      | record the user's verdict                            |
| `--explain`            | print the gate set, run nothing                      |

Exit codes: `0` green, `1` failed, `3` green but awaiting user approval.

---

## 4. Batches and claims

```text
ready(A) = pending AND every dependsOn is done
batch    = maximal conflict-free subset of ready (touches disjoint)
```

- Batches are sequential; activities inside a batch are parallel.
- `--claim` rejects an activity that is not ready or not in the current batch.
- The plugin blocks edits until every activity of the batch is claimed, so a
  batch of N cannot be executed one-by-one by accident.
- `--activity` re-checks the real diff against `touches`: a stray file fails the
  activity.

State paths (`activities.json`, `BACKLOG.md`, `.harness/**`, `progress/**`) are
excluded from the touches check and are writable only by the orchestrator.

---

## 5. Gates

Planning: `planning-structure`, `backlog`, `planning-docs`, `puml`,
`docsgen-config`.

Development: `format`, `lint`, `type`, `test` (targeted → full), `build`,
`contract` (optional, needs the live API), `structure`, `docs`, `docsgen`,
`docblocks`, `touches`. Each gate is configurable in `CONFIG`; a disabled gate
prints `[SKIP]` and the summary distinguishes green from "not checked".

Commands for this repo (see `docs/harness/verification.md` for the measured
costs):

| Gate      | Command                              |
| --------- | ------------------------------------ |
| format    | `npm run format:check`               |
| lint      | `npm run lint:check`                 |
| type      | `npm run typecheck`                  |
| test      | `npm test` / `npx vitest run <spec>` |
| build     | `npm run build`                      |
| docsgen   | `npm run docs:gen` (Compodoc)        |
| docblocks | `node scripts/check-docblocks.mjs`   |

---

## 6. Why the reviewer role is gone

The old harness ended every activity with an `implementation-reviewer` agent. It
cost a full gate run (91–104 s in the canonical repo) and produced a verdict the
user could not audit. Review is the user's job now, at two checkpoints: plan
approval and story close. The harness enforces the boundary mechanically with
exit code `3` and a recorded approval — there is no role to outsource it to.

---

## 7. Local state vs tracked state

Tracked: `BACKLOG.md`, `.harness/state.json`, `docs/planning/**`,
`docs/harness/**`, `AGENTS.md`, `.opencode/**`, `opencode.json`, the harness
scripts, `progress/history.md`, manifests and one lockfile, tooling config.

Local: `activities.json`, `.harness/schedule.json`, `.harness/claims/**`,
`.harness/approvals.json`, `progress/current.md`, `docs/generated/**`.

`docs/harness/git-tracking.md` has the full policy.
