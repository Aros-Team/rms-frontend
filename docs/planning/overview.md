# Overview

> Reconstructed from the code on 2026-11-28. Facts come from the repository; the
> intent below is what the code and the existing docs agree on.

## What this product is

`frontend` is the operations workspace of **RMS** (Restaurant Management System),
a single-page Angular application for a restaurant group. It is the only screen
staff touch: back office for administrators, a cashier workspace, a waiter
workspace and a kitchen board.

It is not the API. Payments, inventory, payroll, scheduling and analytics are
computed by the backend (`https://api.rms.aros.services/api`, `localhost:8080` in
development); the frontend renders them, sends commands and reacts to realtime
events.

## Who uses it

| Role                        | Workspace         | What they do                                                                                                                                             |
| --------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN`                     | `/admin`          | Dashboard, orders, products and recipes, combos, inventory, tables and floor layout, team (workers, schedules, attendance, payroll), analytics, settings |
| `WORKER` with `CASH`        | `/worker/cashier` | Charge orders, pending board, cash shift open/close, receipts, voids                                                                                     |
| `WORKER` with `SERVE`       | `/worker/waiter`  | Pick a table on the floor map, place an order, follow today's orders, order dock                                                                         |
| `WORKER` with `PREPARATION` | `/worker/kitchen` | TV-first preparation board by station: take, ready, no timer theatre                                                                                     |

A worker can hold several activities; the workspace registry decides which ones
they can open (`AreaGuard` is deny-by-default).

## Goals

- One workspace per role, reachable in one hop from login.
- Operational truth in real time: orders, tables, inventory and notifications
  arrive over STOMP, without a manual refresh.
- Money and contracts are unambiguous: every amount is normalized before
  arithmetic, every payload survives the backend envelope.
- The UI never lies about state: loading, empty, forbidden and server-error are
  explicit screens, never an empty table.

## Non-goals

- Business rules that belong to the backend (pricing authority, payroll
  calculation, cost breakdowns, stock movements).
- Offline-first mutation. A service worker caches the shell; it does not queue
  writes.
- Multi-tenant branding or a theme editor. One brand, light and dark.
- Native mobile apps; the waiter surface is a responsive web app at 390×844.

## Open questions

- Is the production API host stable enough to pin in `environment.ts`, or should
  it move to runtime configuration?
- Does the kitchen surface need its own deployable (TV hardware) or stay a route?
- Should analytics keep its own OpenAPI document (`docs/analytics.yaml`) or merge
  into the backend spec once `/v3/api-docs` publishes the envelope?
