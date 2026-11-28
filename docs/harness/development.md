# Development Workflow

> Two exclusive stages, one direction: PLANNING → DEVELOPMENT.
> Inside development, work moves story by story.

---

## 1. PLANNING

**Purpose:** decide the foundation. No implementation.

Produce:

1. `docs/planning/overview.md` — product, users, goals, non-goals.
2. `docs/planning/architecture.md` — context, containers, layers.
3. `docs/planning/stack.md` + ADRs — technologies and why.
4. `docs/planning/structure.md` — where code lives.
5. `docs/planning/contracts.md` — contracts with the backend, envelopes, errors.
6. `docs/planning/c4/*.puml` — context, container, component.
7. `docs/planning/sequences/*.puml` — the flows that matter.
8. `BACKLOG.md` — coarse user stories in the user's words.

Rules:

- No source edits, no tests, no build. The plugin blocks them.
- Do not pre-decompose the backlog. Activities appear only for the story the user
  selects.
- Ask for decisions; do not invent the product.
- A story may be vague. Ambiguity belongs in `open questions`.

Done when `npm run harness:planning` is green **and** the user approves:

```bash
npm run harness:start-dev -- --user-approved --by <name>
```

This is one-way. There is no `--plan`.

---

## 2. DEVELOPMENT

### 2.1 Select the story

1. The user picks a story.
2. Set exactly one `- status: active` in `BACKLOG.md`.
3. Resolve `open questions` with the user before decomposing.
4. Derive activities for **that story only**.

### 2.2 Decompose into activities

An activity is a cohesive set of interrelated tasks, usually one technical layer.
Example for _"the weekly calendar needs tests and fresh baselines"_:

| Activity     | Tasks                                                        |
| ------------ | ------------------------------------------------------------ |
| docs         | docstrings for the timeline model, ADR if the layout changes |
| unit tests   | lane stacking, closed days, empty days, hour axis            |
| baselines    | regenerate the Playwright screenshot, document the reason    |
| verification | `--activity` green, README of the suite updated              |

Rules:

- `storyId` links the activity to its story.
- `dependsOn` is the real order; `[]` means independent.
- `touches` is mandatory: every path prefix the activity may write.
- Every activity's first task is its documentation task.
- The tests activity precedes the implementation activity.

Show the plan to the user and wait for the OK.

### 2.3 Schedule

```bash
npm run harness:schedule
```

The harness builds batches from `dependsOn` and `touches`:

- a batch = independent activities with disjoint `touches`;
- batches are sequential;
- a batch of N runs with N executors **in one message**.

### 2.4 Execute an activity

Each executor, inside its `touches`:

```text
1. DOCUMENT   decision -> ADR + planning doc/diagram
              public surface -> docstrings in the code
2. TEST       tests for this activity; confirm RED
3. IMPLEMENT  minimal code; confirm GREEN
4. VERIFY     npm run harness -- --activity ACT-xx
```

The documentation step is not "write a markdown feature doc". It is:

- the decision record, when the activity decides something;
- the docstrings, always;
- the planning documents and diagrams, when the decision changes them.

### 2.5 Close the story

1. Every activity `done`.
2. Story `- status: awaiting-approval`.
3. `npm run harness -- --story US-xxx`.
4. Exit `3` → present evidence → ask the user.
5. `--approve-story US-xxx --by <name>` → `--story` again.
6. Mark `done`, archive to `progress/history.md`, clear `activities.json`.

---

## 3. Why this order

| Choice                             | Reason                                                |
| ---------------------------------- | ----------------------------------------------------- |
| Foundation before code             | It is cheaper to change a diagram than a component    |
| Stories before activities          | The user's want is stable; the technical plan is not  |
| Activities derived just-in-time    | 50 stories do not need 80 activities on day one       |
| Documentation first in an activity | Decisions and docstrings are cheapest before the code |
| Tests before implementation        | The test defines "done" for that activity             |
| Parallel independent layers        | A service and its template rarely need each other     |
| User approves the story            | A human verdict beats an agent reviewing itself       |

---

## 4. Exceptions

- **Bug fixes** may start with the failing regression test, then document the
  cause, then fix.
- **Refactors** may already have docs and tests; update only what went stale.
- **Spikes** live in `progress/explore/`; they become a story only when they
  produce a decision.
- **Contract drift with the backend** is documented in
  `docs/planning/contracts.md` first; the frontend never silently accepts a new
  envelope.

---

## 5. Declaring done

- The activity is green with `--activity` and stayed inside `touches`.
- The story is green with `--story` and approved by the user.
- The docs and ADRs describe the current behavior.
- `progress/current.md` tells the next agent where things stand.
