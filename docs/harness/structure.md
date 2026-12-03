# Harness Structure

> Where every harness file lives, and how to add one. Product code layout lives
> in `docs/planning/structure.md`; it is not duplicated here.

---

## 1. Tree

```text
AGENTS.md                      entry point and contract
BACKLOG.md                     user stories (user owned)
activities.json                activities of the active story (local, ignored)
opencode.json                  agent permissions + deny list
.harness/
  state.json                   stage (tracked)
  schedule.json                computed batches (local)
  claims/                      active executor claims (local)
  approvals.json               recorded user approvals (local)
.opencode/
  agent/main-orchestrator.md   the only state writer
  agent/task-executor.md       one activity, inside touches
  plugins/harness-guard.js     mechanical protocol enforcement
docs/
  planning/                    foundation: overview, architecture, stack,
                               structure, contracts, adr/, c4/, sequences/
  harness/                     how verification works (this folder)
    activities.schema.json     JSON Schema for activities.json
  DESIGN.md                    visual system and design gate
  generated/                   Compodoc output (build output, ignored)
scripts/
  harness.mjs                  engine: stage, steps, gates, claims, approval
  harness-lib.mjs              pure logic: backlog, batching, touches
  harness-lib.spec.mjs         engine logic tests (node --test)
  build_harness.mjs            local state bootstrap
  check-docblocks.mjs          docblock gate with baseline
  check-design-tokens.mjs      design gate
  check-request-shapes.mjs     DTO vs live OpenAPI (needs the API)
progress/
  current.md                   live session (local)
  history.md                   durable record (tracked)
  explore/                     research notes
src/                           product code (see docs/planning/structure.md)
tests/e2e/                     Playwright smoke, a11y, visual
```

---

## 2. Dependency direction

```text
BACKLOG.md  ->  activities.json  ->  schedule  ->  executors  ->  gates
```

- `BACKLOG.md` is user owned.
- `activities.json` is derived from one story and is orchestrator owned.
- The schedule is computed, never hand written.
- Executors only write inside their `touches`.
- Gates prove the result.

---

## 3. Adding a file

| File kind              | Home                                    | Rule                                      |
| ---------------------- | --------------------------------------- | ----------------------------------------- |
| Harness command        | `scripts/harness.mjs`                   | Add the flag to `printHelp` + a lib test  |
| Pure logic             | `scripts/harness-lib.mjs`               | Unit test in `harness-lib.spec.mjs` first |
| Gate                   | `CONFIG.gates` in `scripts/harness.mjs` | Never leave a gate `null` without a note  |
| Orchestrator behaviour | `.opencode/agent/main-orchestrator.md`  | Keep state ownership rules                |
| Executor behaviour     | `.opencode/agent/task-executor.md`      | Keep document/test/implement loop         |
| Planning artifact      | `docs/planning/`                        | Stories only in `BACKLOG.md`              |
| Decision               | `docs/planning/adr/`                    | One decision, indexed                     |

If a file does not fit, the structure is wrong, not the folder.

---

## 4. Forbidden

- A hand-written feature spec next to the code (docstrings are the source).
- Generated docs edited by hand or committed.
- State files written by an executor.
- A second harness entry point (the old `scripts/harness.js` is gone; do not
  resurrect it).
- A batch executed serially.
- A story closed without recorded approval.
- Extending `docblock-baseline.txt` to make a new symbol pass.

---

## 5. Definition of done

- [ ] The file lives in its documented home.
- [ ] The engine change has a unit test in `harness-lib.spec.mjs`.
- [ ] The docs that describe the tree are still true.
- [ ] `node --test scripts/harness-lib.spec.mjs` is green.
