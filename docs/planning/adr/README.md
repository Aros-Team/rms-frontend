# Architecture Decision Records

> Every decision that changes the foundation, a contract or a flow gets one
> numbered file here. The index is the source of truth.

## Rules

1. One decision per file: `NNNN-kebab-title.md`, zero-padded and sequential.
2. `0001` records the harness migration; never renumber it.
3. A superseded ADR stays in place with `status: superseded by NNNN`.
4. The file is written in the activity that takes the decision, in its `DOCUMENT`
   step.
5. Add the row to the index in the same change.

## Index

| ADR  | Title                                     | Status   | Date       |
| ---- | ----------------------------------------- | -------- | ---------- |
| 0001 | Adopt the two-stage harness               | accepted | 2026-11-28 |
| 0002 | Normalize money and the `{data}` envelope | accepted | 2026-11-28 |
| 0003 | Oxlint + tsgolint for TypeScript, Oxfmt   | accepted | 2026-11-28 |

ADRs `0002` and `0003` are **reconstructed from the code** on 2026-11-28: the
decisions were already implemented before this foundation existed.

## Template

Copy `adr-template.md` to `NNNN-<title>.md` and fill it.
