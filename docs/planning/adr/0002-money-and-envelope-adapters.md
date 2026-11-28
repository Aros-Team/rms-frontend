# 0002 — Normalize money and the `{data}` envelope at the wire boundary

- **Status:** accepted (reconstructed from the code on 2026-11-28)
- **Date:** 2026-11-28
- **Activity:** was implemented as activities 37 and 38 of the old harness
- **Deciders:** project owner

## Context

The backend changed two things without changing the published OpenAPI document:

1. Every successful payload started being wrapped in `{ "data": … }`. The
   frontend kept reading flat payloads, so login stored `undefined` tokens and
   every authenticated request left without a bearer.
2. Money arrived in three shapes over time: Java `BigDecimal` numbers, decimal
   strings, and `{ amount, currency }` objects. Components that added raw values
   produced `NaN` or string concatenation in totals.

Both problems were discovered in production behaviour, not by a gate.

## Decision

1. Unwrap the envelope in exactly one place: `envelopeInterceptor`, tolerant to
   flat payloads (so a rollback on the backend is safe). Blobs, `FormData`,
   arrays, scalars, empty bodies and every error pass through untouched.
2. Normalize money at the boundary with `toAmount()` / `tryToAmount()`; render
   through the `money` pipe. No component performs arithmetic on a raw wire
   value.
3. Pagination is normalized by `unwrapPage()` for the three dialects the backend
   publishes.
4. Contract changes are validated against the live spec:
   `npm run contract:shapes`.

## Alternatives considered

| Alternative                                              | Why not                                             |
| -------------------------------------------------------- | --------------------------------------------------- |
| Unwrap in each service                                   | 20+ call sites, each one a chance to forget         |
| Adopt the envelope only after the OpenAPI is regenerated | The spec is still flat; waiting would block the app |
| Type money as `number` and cast                          | Hides the string dialect and re-creates `NaN`       |
| Require a backend version field                          | The backend does not publish one                    |

## Consequences

- **Positive:** one place to change when the wire changes; login and every
  authenticated call work regardless of the envelope; totals are correct across
  orders, payroll, analytics and cashier.
- **Negative:** a double unwrap would corrupt payloads whose data legitimately has
  a `data` field; the interceptor is registered last and documented as the only
  unwrapper.
- **Follow-up:** the backend must regenerate `/v3/api-docs` with the envelope and
  the money shape; until then `contract:shapes` reports drift by design.

## References

- `docs/planning/contracts.md` — transport, money, pagination.
- `src/app/core/interceptors/envelope/envelope.ts`.
- `src/app/shared/models/dto/common/money.ts`, `.../pagination.ts`.
- Related ADRs: 0001.
