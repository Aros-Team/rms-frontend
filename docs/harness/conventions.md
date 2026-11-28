# Conventions

> Style, naming, docstrings and decision records. Follow exactly.

---

## 1. Language and style

- **TypeScript 5.9, strict** (`strict`, `noImplicitOverride`,
  `noPropertyAccessFromIndexSignature`, `noImplicitReturns`,
  `noFallthroughCasesInSwitch`). Angular 21 standalone components, signals,
  zoneless change detection.
- **Oxfmt** owns formatting (`npm run format`); **Oxlint** owns TypeScript
  quality (`npm run lint:ts`); **ESLint** owns Angular templates
  (`npm run lint:templates`: accessibility and `no-inline-styles`).
- No `any` leaks across a public API; `no-unsafe-assignment`/`-return`/`-argument`
  are on. Narrow at the wire boundary instead of casting.
- No dead code, unused imports or unused variables.
- No debug output (`console.log` is a finding; `Logging` is the service).
- No TODOs without context (owner + why + next step).
- 100-column width, 2-space indent, single quotes (`.oxfmtrc.json`).
- Templates follow `docs/DESIGN.md`: semantic tokens only, no raw colours,
  shadows or arbitrary `z-[…]` values.

Format: `npm run format`. Lint: `npm run lint:check`, zero warnings. Never disable
a rule ad hoc; change the config and document it in `docs/DESIGN.md` or here.

---

## 2. Naming

| Element           | Convention                           | Example                  |
| ----------------- | ------------------------------------ | ------------------------ |
| Source file       | kebab-case                           | `order-dock.ts`          |
| Component class   | PascalCase, no `Component` suffix    | `OrdersTable`            |
| Service class     | PascalCase                           | `PaymentService`         |
| Function/variable | camelCase                            | `calculateTotalPrice()`  |
| Constant          | UPPER_SNAKE_CASE                     | `MAX_REFUND_AMOUNT`      |
| HTTP DTO          | `*-response.ts` / `*-query.ts`       | `order-response.ts`      |
| Test file         | colocated spec                       | `order-dock.spec.ts`     |
| Route path        | kebab-case, Spanish UI, English code | `/admin/manage/products` |

Names state the contract. A reader should understand the purpose without opening
the file.

---

## 3. Docstrings — the documentation source

Documentation is generated from code (Compodoc). Docstrings are part of the
build, not a courtesy.

- Every exported symbol has a docstring: purpose, parameters, return value,
  thrown/returned errors and one usage note when it is not obvious.
- Document the **why** and the contract; do not restate the signature.
- Keep them current in the same change that changes the behavior.
- The gate is `node scripts/check-docblocks.mjs`: new exports without a docstring
  fail. The 523 legacy exports are grandfathered in
  `docs/harness/docblock-baseline.txt`; that file is debt with an owner, not a
  pass. Do not extend it to dodge the rule.
- Generated output (`docs/generated/`) is never edited by hand.

Shape:

```text
/** Normalizes the backend price shapes into a single number.
 *  @param value Wire money: `{amount,currency}`, decimal string, number or null.
 *  @returns The amount as a number, or null when the payload is unusable.
 */
```

---

## 4. Decision records (ADRs)

- Any decision that changes the foundation, a contract or a flow gets an ADR in
  `docs/planning/adr/`.
- One decision per file, sequential numbering, indexed in `README.md`.
- Write it in the activity's `DOCUMENT` step, before the implementation.
- Update the affected planning document or PlantUML diagram in the same change.
- A superseded ADR stays; it gets `status: superseded by NNNN`.

A decision without an ADR is a future argument.

---

## 5. Layout

- Product code in `src/app/`: `areas/` (routed workspaces), `core/` (singletons:
  guards, interceptors, services, cache), `shared/` (UI primitives, models,
  pipes, layouts, pure lib).
- Planning docs in `docs/planning/`; harness docs in `docs/harness/`; harness in
  `scripts/`.
- Tests are colocated (`*.spec.ts`); e2e lives in `tests/e2e/`.
- Scripts are not part of the shipped bundle.
- A new top-level folder requires a `docs/planning/structure.md` update first.

---

## 6. Imports and dependencies

- Direction: `areas/` → `shared/` → `core/` → models. `core/` never imports from
  `areas/`.
- Path aliases: `@app/*`, `@core/*`, `@shared/*`, `@models/*`, `@services/*`,
  `@components/*`, `@areas/*`, `@environments/*`. `@features/*` is dead (the
  folder does not exist) — do not use it.
- No cycles.
- Prefer the standard library and existing dependencies (PrimeNG, Tailwind v4,
  Chart.js, `@stomp/stompjs`). `chart.js/auto` and `registerables` are banned:
  register only the controllers you use (`docs/DESIGN.md` 11.1).
- A new foundational dependency needs an ADR and a lockfile update.

---

## 7. Errors and contracts

- HTTP errors are status-driven at the interceptor and typed at the boundary.
  `ProblemDetail.detail` is the user-facing message (`problem-detail.ts`);
  never render HTML or a raw stack.
- Money crosses the wire as `{ amount, currency }` or a decimal string; normalize
  with `toAmount()` before any arithmetic. Never add raw `Money` objects.
- Pagination has three dialects on the wire; consume through `unwrapPage()`.
- Successful payloads may be wrapped in `{ data: … }`; the envelope interceptor
  unwraps once. Never unwrap twice.
- Comments explain **why**, not what. Delete comments that restate the code.

---

## 8. Documentation map

- `docs/planning/*` — product foundation (hand written).
- `docs/harness/architecture.md` — how the harness works.
- `docs/harness/development.md` — stages and story workflow.
- `docs/harness/testing.md` — test policy.
- `docs/harness/verification.md` — gates, steps, commands.
- `docs/harness/structure.md` — where files live.
- `docs/harness/CHECKPOINTS.md` — final state evaluation.
- `docs/DESIGN.md` — visual system.

Docs are part of the contract. If a change makes a doc wrong, the change is not
done.
