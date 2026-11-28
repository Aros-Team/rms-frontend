# Stack

> Reverse-engineered from `package.json`, `package-lock.json`, `angular.json` and
> the tooling configs on 2026-11-28. Decisions that were already baked into the
> code are recorded as ADRs in `docs/planning/adr/`.

## Runtime

| Concern          | Choice                                               | Version      | Why (as evidenced by the code)                                                            |
| ---------------- | ---------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------- |
| Framework        | Angular                                              | 21.2         | Standalone components, signals, zoneless, `@angular/build`                                |
| Language         | TypeScript                                           | 5.9 (strict) | `strict`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns` |
| Change detection | zoneless                                             | —            | `provideZonelessChangeDetection()`; no `zone.js` dependency                               |
| UI kit           | PrimeNG + `@primeuix/themes`                         | 21.x         | Preset built from design tokens in `src/environments/theme.ts`                            |
| Styling          | Tailwind v4 + CSS custom properties                  | 4.x          | `src/styles.css`, semantic tokens in `src/styles/tokens.css`                              |
| Charts           | Chart.js                                             | 4.x          | Registered controllers only; `chart.js/auto` is banned                                    |
| Realtime         | `@stomp/stompjs` over native WebSocket               | —            | `core/services/websocket/websocket.ts`; no SockJS                                         |
| Markdown         | `marked` + `dompurify`                               | —            | Chat/notification rendering                                                               |
| Auth tokens      | `jwt-decode` + cookies (`rms_access`, `rms_refresh`) | —            | `core/services/auth/auth.ts`                                                              |
| PWA              | `@angular/service-worker`                            | —            | `ngsw-config.json`; disabled in dev                                                       |
| Locale           | `es-ES`, COP                                         | —            | `LOCALE_ID`, money pipe, `es` locale data                                                 |

## Build and serve

- Builder `@angular/build:application`, output `build/dist`.
- Production budgets: initial 810 kB warn / 850 kB error; any 240/300 kB;
  component style 16/32 kB.
- Development replaces `environment.ts` and `theme.ts`.
- Docker image `spalaxdev/rms-frontend` from `build/Dockerfile` (nginx, SPA
  fallback, CSP/HSTS in `build/nginx.conf`).

## Quality tooling

| Concern             | Tool                                     | Command                   | Measured                             |
| ------------------- | ---------------------------------------- | ------------------------- | ------------------------------------ |
| Format              | Oxfmt                                    | `npm run format:check`    | ~3 s                                 |
| Lint (TS)           | Oxlint + `tsgolint` (type-aware)         | `npm run lint:ts`         | ~2–6 s                               |
| Lint (templates)    | ESLint + `angular-eslint` template rules | `npm run lint:templates`  | ~3 s                                 |
| Types               | `tsc --noEmit` (`tsconfig.app.json`)     | `npm run typecheck`       | ~20 s                                |
| Unit tests          | vitest + jsdom + Angular TestBed         | `npm test`                | ~120–150 s (187 files / 1,742 tests) |
| E2E / a11y / visual | Playwright + axe-core                    | `npx playwright test`     | needs a running app                  |
| Design gate         | `scripts/check-design-tokens.mjs`        | `npm run design:check`    | ~1 s                                 |
| Contract shapes     | `scripts/check-request-shapes.mjs`       | `npm run contract:shapes` | needs the live API                   |
| Docs                | Compodoc                                 | `npm run docs:gen`        | ~50 s, output `docs/generated/`      |
| Harness             | `scripts/harness.mjs`                    | `npm run harness`         | stage-aware                          |

## Repository facts worth remembering

- Package manager: **npm** with a committed `package-lock.json`.
- CI runs lint + vitest on `dev`; release builds the Docker image on `main`.
- Playwright is **not** in CI; visual baselines are refreshed deliberately.
- The API is the contract authority; there is no committed full OpenAPI file
  except `docs/analytics.yaml` (analytics only).

## Open questions

- Compodoc takes ~50 s. If activity closes start to hurt, evaluate TypeDoc +
  a JSDoc pass, or run Compodoc only at story close.
- Is `@features/*` worth deleting from `tsconfig.json`? The target folder does not
  exist.
