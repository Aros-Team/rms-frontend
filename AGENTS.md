# AGENTS.md — RMS (frontend)

> Agent navigation map. Read only what you need (progressive disclosure).
> Two stages, one direction: **PLANNING → DEVELOPMENT**.

This repository is `frontend`: the Angular 21 operations workspace of the RMS
(Restaurant Management System): admin, cashier and worker areas on top of the REST
API and the realtime gateway.

## Before start

1. `npm run harness:stage` — prints the stage. Do not guess it.
2. Run the current stage checks:
   - `planning` → `npm run harness:planning`
   - `development` → `npm run harness:fast`
3. If anything is red, **STOP** and resolve the environment. A red environment is
   not a starting point.
4. Read `progress/current.md` and `BACKLOG.md`.
5. In `development`, read `activities.json` and run `npm run harness:schedule`.

## Repo map

| Path                             | When read                                        |
| -------------------------------- | ------------------------------------------------ |
| `BACKLOG.md`                     | always; user stories                             |
| `.harness/state.json`            | always; the current stage                        |
| `docs/planning/overview.md`      | understand the product                           |
| `docs/planning/architecture.md`  | before any design decision                       |
| `docs/planning/stack.md`         | technology choices                               |
| `docs/planning/contracts.md`     | before touching an API call                      |
| `docs/planning/structure.md`     | before creating files/folders                    |
| `docs/planning/c4/*.puml`        | system context, containers                       |
| `docs/planning/sequences/*.puml` | flows you are about to change                    |
| `docs/planning/adr/`             | decisions already taken                          |
| `docs/harness/development.md`    | stage and story workflow                         |
| `docs/harness/verification.md`   | gates and commands                               |
| `docs/harness/testing.md`        | before writing tests                             |
| `docs/harness/structure.md`      | where files live                                 |
| `docs/harness/conventions.md`    | docstrings, ADRs, naming                         |
| `docs/harness/git-tracking.md`   | tracked vs ignored                               |
| `docs/DESIGN.md`                 | visual system, tokens, forbidden CSS             |
| `src/app/areas/`                 | routed workspaces (admin, cashier, worker, auth) |
| `src/app/core/services/`         | HTTP services and domain caches                  |
| `src/app/shared/`                | UI primitives, models, pipes, layouts            |
| `src/styles/`                    | tokens, global CSS, theme                        |
| `tests/e2e/`                     | Playwright smoke, a11y and visual suites         |
| `activities.json`                | the selected story's plan (local)                |
| `progress/current.md`            | live session state (local)                       |
| `progress/history.md`            | past context (tracked)                           |
| `scripts/harness.mjs`            | verification engine                              |
| `scripts/harness-lib.mjs`        | scheduling and backlog logic                     |
| `.opencode/agent/`               | role definitions                                 |
| `.opencode/plugins/`             | protocol enforcement                             |

All paths are relative to the repo root. No absolute paths, no `../`.

## Stack

- **Angular 21 + TypeScript 5.9 (standalone, signals), vitest, Playwright**
- Package manager: **npm**
- Harness: `npm run harness`
- Tests: `npm test` (vitest) · targeted: `npx vitest run <spec>`
- Build: `npm run build`
- Documentation generator: `npm run docs:gen` (Compodoc → `docs/generated/`)
- Lint/format: `npm run lint:check` (Oxlint + ESLint templates) · `npm run format:check`
  (Oxfmt)
- Types: `npm run typecheck`

## Hard rules

1. **The stage is exclusive and one-way.** PLANNING defines the foundation;
   DEVELOPMENT builds it. You cannot return to PLANNING. Planning artifacts stay
   editable in development.
2. **PLANNING touches no code and no tests.** No source edits, no test files, no
   build. The harness and the plugin block them.
3. **One story at a time.** Pick it from `BACKLOG.md`, set it to `active`, and
   derive activities for that story only.
4. **Activities are derived, never pre-generated.**
5. **Every activity starts with `DOCUMENT`.** Decisions go to an ADR and the
   affected planning doc/diagram; new public surface gets docstrings. No markdown
   feature docs.
6. **TDD applies to the story, not the repository.** The tests activity precedes
   the implementation activity.
7. **Parallel batches are mandatory.** If `--schedule` prints a batch of N
   activities, launch N `task-executor` subagents in ONE message.
8. **The user approves the story.** No agent marks a story `done` on its own.
9. **State files are orchestrator-only.** Executors never write `activities.json`,
   `BACKLOG.md` or `progress/`.
10. **Document in `progress/current.md` while working**, not after.
11. **The API contract is the live backend.** `http://localhost:8080/v3/api-docs`
    is the source of truth before touching a service; `npm run contract:shapes`
    compares DTOs against it when the API is up.
12. **Design tokens only.** `docs/DESIGN.md` and `npm run design:check` decide what
    a template may use.

## PLANNING

Allowed: `docs/planning/**`, `BACKLOG.md`, `AGENTS.md`, `.opencode/**`,
`scripts/**`, `progress/**`, tooling manifests (`package.json`, lockfiles,
formatter/linter config) and `.env.example`.

Planning is done when `npm run harness:planning` is green **and** the user says so.
Then, and only then:

```bash
npm run harness:start-dev -- --user-approved --by <name>
```

Never run `--start-dev` on your own initiative.

## DEVELOPMENT

### 1. Select and plan the story

1. Take the story the user picks; set `- status: active` in `BACKLOG.md`.
2. Resolve its `open questions` with the user **before** decomposing.
3. Write the activities in `activities.json`:
   - `storyId` is the only link to the story.
   - `dependsOn` is the real technical order (`[]` = independent).
   - `touches` lists every path prefix the activity may write.
   - The first task of every activity is its documentation task.
4. Show the decomposition to the user. Wait for the OK. Nothing runs yet.
5. `npm run harness:schedule` → batches.

### 2. Execute one batch

1. Read the first batch. If it has N activities, launch N executors **in one
   message**.
2. Each executor claims first: `npm run harness -- --claim ACT-xx`. The plugin
   blocks edits until the whole batch is claimed.
3. Each executor runs its tasks in order: document, test, implement.
4. When an executor returns, verify: `npm run harness -- --activity ACT-xx`.
   Verification is serial, never while another executor is still editing.
5. Mark the activity and its tasks `done`, then `--schedule` again.

### 3. Close the story

1. All activities done. `npm run harness -- --story US-xxx`.
2. If it exits `3`, the gates are green but the user has not approved. Present the
   evidence (files, tests, docs output, ADRs) and ask.
3. On approval: `npm run harness -- --approve-story US-xxx --by <name>`, then
   `--story US-xxx` again.
4. Mark the story `done`, archive the evidence to `progress/history.md`, reset
   `activities.json` for the next story.

## Verification commands

| Command                                | Step    | Cost                            |
| -------------------------------------- | ------- | ------------------------------- |
| `npm run harness:fast`                 | iterate | changed lint/format + structure |
| `npm run harness:changed`              | iterate | changed files + targeted tests  |
| `npm run harness -- --activity ACT-xx` | close   | targeted + docsgen (~50 s)      |
| `npm run harness -- --story US-xxx`    | close   | full + build + docsgen          |
| `npm run harness:schedule`             | plan    | instant                         |
| `npm run harness:explain`              | inspect | instant                         |

Rules:

- Do not run `--story` after every edit. It is the closing gate.
- Do not edit while a gate runs.
- A batch is closed only when every activity in it is verified.
- A `3` exit from `--story` is the user approval boundary, not a failure.

## User approval protocol

- **Story plan**: show the derived activities and their `touches`; wait for OK.
- **Story close**: show the diff summary, the tests that prove the behavior, the
  ADRs written and the generated docs; wait for the verdict.
- If the user rejects, adjust and ask again. Never mark `done` in advance.
- Record the approval with `--approve-story` and in `progress/history.md`.

## Session close

1. `--story US-xxx` is green and approved.
2. Story `done` in `BACKLOG.md`; `activities.json` cleared for the next story.
3. Summary appended to `progress/history.md`; `current.md` reset.
4. No temp files, debug prints or context-less TODOs.
5. Ask the user which story to take next.

## Greeting

```text
| > Hello, I am the main orchestrator for RMS.
We are in the {{STAGE}} stage. There are X pending stories.
What would you like to do today?
```
