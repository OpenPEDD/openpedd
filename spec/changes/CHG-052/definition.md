---
title: "CHG-052 · The CLI in TypeScript: definition"
description: The request — `@openpedd/cli` is written in TypeScript, compiled to dist/ with its types, as DEC-40 orders
owner: Kevin
version: "0.1"
updated: "2026-12-01"
status: draft
prds: []
---

# CHG-052 · The CLI in TypeScript

**Scope:** `packages/cli`; no stage, rule or format changes. **Track:** `chore`. **Built on:**
CHG-051 (the reader in TypeScript), which is built on CHG-050 (pnpm).

## What was asked

Ignacio, 2026-12-01: go on with the CLI, the second package [`DEC-40`](../../decisions/DEC-40-typescript-on-node.md)
orders, and chain each pull request on the one before.

## Items

| Item | State | Client's words |
|---|---|---|
| `packages/cli/src` in strict TypeScript, compiled to `dist/` with its `.d.ts`; `bin/pedd.mjs` runs `dist/` | done | "seguí con el cli" |
| The CLI's tests in TypeScript, run by Node against `dist/` | done | — |
| `pedd version` and `package.json` say the same version, 0.15.0 | done | — |
| Each pull request based on the previous one's branch, merged in order: CHG-050, CHG-051, CHG-052 | done | "cada pr tiene que ir encadenada" |

## Summary

`@openpedd/cli` is TypeScript, compiled by `tsc` to `dist/` with its types, its PR chained on the reader's.
