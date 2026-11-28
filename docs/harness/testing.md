# Testing Policy

> TDD applies to the story being built, not to the whole repository.
> A test's value is its ability to **fail when the code is wrong**.

Stack: **vitest** (unit, jsdom + Angular TestBed) and **Playwright** (e2e: smoke,
accessibility, visual).

---

## 1. Story-scoped TDD

```
story selected
  -> activities derived
    -> tests activity (write RED)
      -> implementation activity (turn GREEN)
```

Why not global test-first:

- Requirements are often vague when the backlog is written. A test written
  against a guessed contract locks in the wrong idea.
- The backlog is coarse on purpose; the test is written when the story starts and
  the questions are answered.
- Inside the story, the rule is strict: the tests activity comes before its
  implementation activity.

A test that passes before the implementation asserts nothing.

---

## 2. The mutation mindset

Before writing a test, ask: _"If this unit were deleted, returned the wrong value,
or crashed on input X, would this test fail?"_

If not, the test has no value. Rewrite or delete it. The repository already paid
for weak assertions once (see `docs/testing.md`, the 2026-11 policy pass).

---

## 3. Structure

- Co-located specs: `foo.ts` → `foo.spec.ts` in the same folder.
- **AAA**: Arrange → Act → Assert.
- One scenario per test.
- Naming: `should <behavior> when <condition>`.
- Every spec starts with the contract header (`feature`, `contract`, `approach`)
  required by `docs/testing.md`.
- `TestBed.resetTestingModule()` between tests; `httpMock.verify()` in
  `afterEach` for every HTTP test.
- Fixtures are realistic; never encode the implementation in the fixture.

---

## 4. Assertion quality

Strong:

- exact values for deterministic output;
- negative paths: missing, malformed, 400/401/403/404/409, ProblemDetail detail;
- boundaries: empty, null, unicode, large pages;
- rendered output: a specific element/attribute/text, not "contains something".

Weak:

| Pattern                              | Why                                |
| ------------------------------------ | ---------------------------------- |
| `toBeTruthy()` as the only assertion | Passes for almost any value        |
| "did not throw"                      | Says nothing about the outcome     |
| `toHaveBeenCalled()` only            | Asserts a call, not the contract   |
| Reading private internals            | Tests implementation, not behavior |
| Snapshot as the only assertion       | Accepts any change wholesale       |

---

## 5. Mocking

- Mock only at boundaries: `HttpTestingController`, the router, the WebSocket
  client, the clock.
- Never mock the unit's own logic.
- The `{data}` envelope and the `Money` shapes are part of the contract: fixtures
  use the real payload shape, never a simplified one.
- Tests never depend on the developer's machine, network or time of day.

---

## 6. Contract tests

When an activity changes `docs/planning/contracts.md` or a service DTO:

- update the response fixtures to the shape published by the live API
  (`http://localhost:8080/v3/api-docs`);
- keep a spec that fails when a required field disappears or an error shape
  changes;
- `npm run contract:shapes` compares the DTOs against the running API; run it by
  hand before touching a service.

Generated docs are not evidence; the contract test is.

---

## 7. Commands

- Full: `npm test` (187 files / ~1,742 tests, ~120–150 s).
- Targeted: `npx vitest run src/path/to/file.spec.ts`.
- Harness logic: `node --test scripts/harness-lib.spec.mjs`.
- e2e: `npx playwright test` (needs a running app and the seeded roles).

Run targeted tests during the activity and the full suite at story close.

---

## 8. Flakiness and coverage

- Coverage is a signal, not a target.
- No arbitrary sleeps; use fake timers or await the condition.
- No order-dependent tests.
- A flaky test is a bug: fix it or delete it. Never retry it.
- A visual baseline that is older than the code it pins is a failing test, not a
  green one (`tests/e2e/visual/__screenshots__/`).
