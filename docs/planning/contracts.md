# Contracts

> The wire contracts this frontend consumes. Reconstructed from the code on
> 2026-11-28; the live authority is the backend OpenAPI document at
> `http://localhost:8080/v3/api-docs` plus `npm run contract:shapes`.

## 1. Transport

| Contract         | Rule                                                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base URL         | `environment.apiUrl`; relative paths are prefixed by `urlInterceptor`                                                                                                     |
| Auth             | `Authorization: Bearer <access>`; tokens live in `SameSite=Strict` cookies                                                                                                |
| Success envelope | Payload may be `{ data: …, meta?, pagination? }`; unwrapped exactly once by `envelopeInterceptor`. Non-objects, `Blob`, `FormData`, empty bodies and errors are untouched |
| Errors           | RFC 7807 `{type,title,status,detail,instance}` for application errors; bodiless 401/403 from the security filter                                                          |
| Realtime         | STOMP over WebSocket at `environment.wsUrl`, bearer in the CONNECT header                                                                                                 |

## 2. Status semantics

| Status                     | Frontend behaviour                                                                                              |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 401 on a non-auth endpoint | one refresh (`refreshOnce`, single flight) + one replay; failure logs out and redirects to `/login?returnUrl=…` |
| 403                        | `/forbidden` (never `/server-error`)                                                                            |
| 0 / 5xx                    | `/server-error`; `ServerStatus` probes `/health`                                                                |

## 3. Money

Three shapes appear on the wire and must be normalized before arithmetic:

1. `{ amount: "15000.00", currency: "COP" }` (current `MoneyDto`),
2. a decimal string,
3. a plain number (legacy, and what the published OpenAPI still declares).

`toAmount()` / `tryToAmount()` in `shared/models/dto/common/money.ts` is the only
allowed conversion. Rendering goes through the `money` pipe. A `NaN` or a
concatenated string in a total is a contract bug, not a formatting bug.

## 4. Pagination

Three dialects coexist and are normalized by `unwrapPage()`:

| Dialect                                                                 | Example endpoint                      |
| ----------------------------------------------------------------------- | ------------------------------------- |
| `{ items, total, page, size, total_pages }`                             | `v1/orders`                           |
| Spring HATEOAS `{ content, page: { size, totalElements, totalPages } }` | `v1/products`, `v1/supplies/variants` |
| Bare array                                                              | several catalog lists                 |

A service that assumes one dialect and bypasses `unwrapPage()` is a defect.

## 5. Auth

```text
POST /auth           -> { type: 'SUCCESS' | 'TFA_REQUIRED', username, accessToken, refreshToken }
POST /auth/refresh   -> new token pair (single-flight on the client)
GET  /auth           -> UserInfo { id, name, document, email, role, areas, areaActivities? }
```

Guards depend on `UserInfo`: `RoleGuard` checks the area (`admin` | `worker`),
`AreaGuard` checks the workspace activities (`CASH`, `SERVE`, `PREPARATION`).

## 6. Realtime topics

| Topic                                                         | Consumers                            |
| ------------------------------------------------------------- | ------------------------------------ |
| `/topic/orders/{created,preparing,ready,delivered,cancelled}` | kitchen, orders table, dashboard     |
| `/topic/tables/status`                                        | dashboard, tables page, tables cache |
| `/topic/inventory/updates`                                    | inventory                            |
| `/topic/special-selections/updated`                           | special-selections cache             |
| `/topic/notifications`, `/topic/users/{id}/notifications`     | notification center                  |

Payloads carry the entity id and the new status; the client patches or invalidates
its cache. There is no full-refetch topic.

## 7. Domain endpoints in use

`v1/orders` (list, create, prepare, detail start/ready/deliver, area start/ready,
cancel, update) · `v1/products` (+ options, prep-time, cost, cost-breakdown,
enable/disable) · `v1/categories` · `v1/option-groups` · `v1/combos` ·
`v1/special-selections` (+ available, history, revert, suggest-price) ·
`v1/inventory`, `v1/supplies` (+ variants, categories, units), `v1/suppliers`,
`v1/purchases` · `v1/schedules`, `v1/admin/time-logs`, `v1/workers/me/clock-in|out`,
`v1/workers/me/schedule` · `v1/workers` (+ salary-history, area-activities,
images) · `v1/payroll` (+ events, events/calculate, settle) · `v1/payments`
(+ pending, journal, void), `v1/cash-shifts` (open, close, current, summary) ·
`v1/analytics/*` (prime-cost, menu-engineering, operations, cohort, alerts,
top-selling) · `v1/settings/*`, `v1/config` · `v1/floor-layout` (+ map, tables) ·
`v1/tables`, `v1/areas`.

## 8. Change protocol

1. Read `http://localhost:8080/v3/api-docs` before touching a service.
2. Update the DTO and the spec fixture to the real shape.
3. If the shape changes a screen's contract, update this document in the same
   activity.
4. Run `npm run contract:shapes` with the API up and report the result.
