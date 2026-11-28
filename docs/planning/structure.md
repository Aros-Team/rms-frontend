# Structure

> The tree as it exists on 2026-11-28. Harness files are documented in
> `docs/harness/structure.md`.

## 1. Top level

```text
src/                     application code
  main.ts                bootstrap (locale data + bootstrapApplication)
  index.html             shell document, theme bootstrap, preconnects
  styles.css             Tailwind + primeicons + tokens + global + controls
  test-setup.ts          vitest Angular environment
  environments/          environment.ts, theme.ts (+ development variants)
  styles/                tokens.css, global.css, controls.css, primeicons.css
  types/                 ambient declarations (stomp)
  app/
    app.ts / app.html / app.config.ts / app.routes.ts
    areas/               routed workspaces
    core/                singletons
    shared/              UI, models, pipes, layouts, pure lib
tests/
  smoke.spec.ts          root smoke spec
  e2e/                   Playwright: smoke/, a11y/, visual/, support/
public/                  icons, manifest, Archivo font files
docs/                    planning, harness, DESIGN.md, testing.md
scripts/                 harness, design gate, contract shapes
build/                   Dockerfile, nginx.conf
```

## 2. `src/app/areas`

| Area       | Contents                                                                                                                                                                                                                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auth/`    | shell + `login`, `password-recovery` (forgot/reset/change), `setup-account`, `two-factor/verify`                                                                                                                                                                                                                                             |
| `admin/`   | shell + `dashboard`, `orders`, `team` (`workers`, `schedules`, `attendance`, `payroll`, `time-logs`), `manage` (`products` + recipe page, `categories`, `tables`, `areas`, `combos` + wizard/history, `inventory`), `analytics` (`prime-cost`, `menu-engineering`, `operations`, `cohort`, `alerts`), `settings`, `product-creation`, `chat` |
| `worker/`  | shell + `worker-landing`, `features/waiter`, `features/kitchen`, `features/my-schedule`                                                                                                                                                                                                                                                      |
| `cashier/` | `cashier-area` page + `components/{order-charge,pending-board,receipt,shift-dialog,void-payment-dialog}`, `data/order-lookup`, `lib/`, `testing/`                                                                                                                                                                                            |

`cashier` is a page mounted through the worker module registry, not a shell.

## 3. `src/app/core`

- `cache/resource-cache/resource-cache.ts` — the cache abstraction.
- `config/navigation/{role-navigation,worker-modules}.ts` — role matrix and the
  workspace registry.
- `guards/{auth,role,area,redirect-guard}/` — route protection.
- `interceptors/{url-interceptor,jwt,error,envelope}/` — HTTP pipeline.
- `preloading/selective-preloading-strategy.ts` — opt-in route preload.
- `services/` — one file per domain: `orders/order.ts`, `products/product.ts`,
  `payments/payment.ts`, `payroll/`, `analytics/`, `special-selections/`,
  `floor-layout/`, `schedules/`, `workers/`, `websocket/`, `chat/`,
  `notifications/`, `settings/`, `theme/`, `accessibility/`, `logging/`,
  `server-status/`, plus their cache wrappers.
- `title-strategy/title-strategy.ts` — `"<route title> | RMS"`.
- `directives/lazy-load/`.

## 4. `src/app/shared`

| Folder                       | Holds                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui/`                        | design-system primitives (button, input, select, dialog, sheet, table, skeleton, chart, treemap, stat-tile, status-pill, switch, textarea…) |
| `components/`                | shell pieces (header, sidebar, order dock, product card, dialogs, error pages)                                                              |
| `layout/`                    | `layout/` (admin shell) and `worker-layout/`                                                                                                |
| `models/dto/<domain>/`       | wire shapes per domain (`common/` holds money, pagination)                                                                                  |
| `models/domain/{area,user}/` | client-side domain models                                                                                                                   |
| `lib/`                       | pure helpers (problem detail, http error mapping, date format, password policy, option selection, product image)                            |
| `pipes/`                     | `money`, `metric-value`, `option-names`, `table-number`                                                                                     |
| `skeletons/`                 | list and table skeletons                                                                                                                    |
| `features/`                  | shared screens: `habeas-data`, `order-creation`, `settings`                                                                                 |

## 5. Conventions that matter

- Feature folders hold one component per folder: `.ts`, `.html`, `.css`,
  `*.spec.ts`. Some entry files are flat (`payroll-page.ts`, `schedules-page.ts`,
  `worker-landing.ts`); do not multiply the pattern.
- Specs are colocated with their subject.
- Pure logic goes in `shared/lib/` or `core/services/<domain>/*.ts` with a spec,
  never inside a component.
- A new routed screen needs: the component folder, the route entry in
  `app.routes.ts` (or the worker module registry), the guard data, and a title.

## 6. Where not to add code

- `docs/generated/` (Compodoc output).
- `build/` (deploy artefacts).
- Inside `app.config.ts` beyond provider wiring.
- A second `core` service for a domain that already has one.
