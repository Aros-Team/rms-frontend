# Architecture

> Reconstructed from the code on 2026-11-28. Diagrams: `docs/planning/c4/` and
> `docs/planning/sequences/`. Harness architecture lives in
> `docs/harness/architecture.md`.

## 1. Shape

RMS frontend is a **zoneless Angular 21 SPA**: one bundle, lazy route areas, no
server-side rendering, no hydration. It talks to three external systems:

- the **REST API** (`/api`, JWT bearer) for every read and command;
- a **STOMP gateway** (`/ws-native`) for order, table, inventory, notification
  and special-selection events;
- an **agent service** (`abi.aros.services`) used only by the admin chat, over a
  server-sent `fetch` stream.

State is client-side: Angular signals plus a small `ResourceCache` layer. There is
no global store.

## 2. Containers

| Container             | Responsibility                                                   | Evidence                               |
| --------------------- | ---------------------------------------------------------------- | -------------------------------------- |
| Browser (Angular app) | routing, guards, workspaces, rendering, caches                   | `src/app`                              |
| Service worker        | app-shell precache, asset cache; disabled in dev                 | `ngsw-config.json`, `app.config.ts`    |
| REST API              | domain authority: orders, catalog, inventory, payroll, analytics | `environment.ts`, `core/services/**`   |
| STOMP gateway         | push events by topic                                             | `core/services/websocket/websocket.ts` |
| Agent service         | chat stream for admins                                           | `core/services/chat/chat.ts`           |
| Static host (nginx)   | SPA fallback, CSP, HSTS, compressed assets                       | `build/nginx.conf`                     |

## 3. Layers

```text
src/app/areas/     routed workspaces (auth, admin, worker, cashier components)
src/app/core/      singletons: guards, interceptors, services, cache, config
src/app/shared/    UI primitives, layouts, models, pipes, pure lib
src/app/shared/models/dto/   wire shapes per domain
src/styles/        tokens, global CSS, controls
```

Import direction is `areas → shared → core → models`; `core` never imports from
`areas`. Path aliases are declared in `tsconfig.json`.

### Routing

`app.routes.ts` mounts four shells, all lazy: the auth area, `/admin` behind
`AuthGuard + RoleGuard`, `/worker` behind `AuthGuard + RoleGuard` with a child
`AreaGuard`, and the public screens (`/login`, `/login/verify`,
`/forgot-password`, `/reset-password`, `/setup-account`, `/server-error`,
`/forbidden`, `**` → 404). `/cashier` redirects to `/worker/cashier`;
`/dev/ui` exists only in dev mode.

Worker routes are not hand-written per screen: `worker-modules.ts` is a registry
of workspace modules (`cashier` priority 0, `waiter` priority 1, `kitchen`
priority 2), each with the area activities it requires. `AreaGuard` compares the
route's required workspace with the user's activities and redirects the landing
route to the highest-priority accessible workspace.

### HTTP boundary

Four interceptors, in registration order: `urlInterceptor` (prefixes the API
base URL), `jwtInterceptor` (bearer token, skipping public auth paths),
`errorInterceptor` (401 → single-flight refresh + one replay, then logout with
`returnUrl`; 403 → `/forbidden`; 0/5xx → `/server-error`) and
`envelopeInterceptor` (unwraps `{ data: … }` on success, never on errors).

### Data

`ResourceCache<T>` is the only cache abstraction: a signal entry, computed
`data/status/error/isLoading`, 5-minute TTL, stale-while-revalidate, request
versioning to discard stale responses, and `patchData()` for realtime updates.
Domain caches wrap it (products, categories, inventory, tables, workers, payroll,
analytics, combos, special selections). Services that are command-oriented
(orders, payments, cash shifts) expose Observables and keep state in the
component.

Pagination is normalized by `unwrapPage()` for the three dialects the backend
publishes: `{items,…}`, Spring HATEOAS `{content,page:{…}}` and bare arrays.
Money is normalized by `toAmount()` for `{amount,currency}`, decimal strings and
plain numbers.

### Realtime

One `WebSocket` singleton wraps `@stomp/stompjs`: bearer header on connect,
5 s reconnect, 20 s heartbeats, ref-counted topic subscriptions that re-subscribe
after a reconnect, and an internal invalidation bus. Topics in use:
`/topic/orders/{created,preparing,ready,delivered,cancelled}`,
`/topic/tables/status`, `/topic/inventory/updates`,
`/topic/special-selections/updated`, `/topic/notifications` and
`/topic/users/{id}/notifications`.

### Visual system

`docs/DESIGN.md` is authoritative: semantic tokens in `src/styles/tokens.css`,
Archivo variable font, PrimeNG preset built from the tokens, light/dark/high
contrast, and `npm run design:check` as the gate.

## 4. Known fragility

| Area                     | Why it hurts                                                                               | Where                                           |
| ------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| Auth refresh/replay      | cross-cutting, status-driven; a race logs the user out                                     | `core/services/auth`, `core/interceptors/error` |
| Worker workspace routing | JWT claims, `user.areas` and `areaActivities` must agree or the user lands on `/forbidden` | `core/guards/area`, `role-navigation.ts`        |
| Money drift              | wire shapes vary; arithmetic on raw values yields `NaN` or concatenation                   | `shared/models/dto/common/money.ts`             |
| Envelope + pagination    | a service that bypasses the adapters renders nothing, silently                             | `envelope.ts`, `pagination.ts`                  |
| Realtime ownership       | several components connect the same singleton                                              | `core/services/websocket`                       |

## 5. What this document does not cover

Business rules, pricing and payroll maths belong to the backend. The frontend
mirrors their contracts, not their logic.
