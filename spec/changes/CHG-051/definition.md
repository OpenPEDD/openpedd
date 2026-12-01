---
title: "CHG-051 · The reader in TypeScript: definition"
description: The request — `@openpedd/reader` is written in TypeScript, compiled to dist/ with its types, and the stack question closes
owner: Kevin
version: "0.1"
updated: "2026-12-01"
status: draft
prds: []
---

# CHG-051 · The reader in TypeScript

**Scope:** `packages/reader` and the decision on the stack; no stage, rule or format changes.
**Track:** `chore`. **Built on:** CHG-050 (pnpm).

## What was asked

Ignacio, 2026-12-01: move the project to TypeScript, one package at a time, the reader first, since
the Cloud imports it at a pinned version.

## Items

| Item | State | Client's words |
|---|---|---|
| The stack decided: TypeScript on Node, `tsc`, pnpm ([`DEC-40`](../../decisions/DEC-40-typescript-on-node.md), closes `Q-11`), surveyed in [`MKT-21`](../../foundations/market/typescript-build.md) | done | "usar typescript" |
| `packages/reader/src` in strict TypeScript, compiled to `dist/` with its `.d.ts`; same output, byte for byte | done | — |
| The reader's tests in TypeScript, run by Node against `dist/` | done | — |
| `@openpedd/cli` and the MCP move next, each in its own change | open | — |

## Keep in mind

| What | Why |
|---|---|
| `pnpm install` builds `dist/`; after a change to `src/`, `pnpm build` | The CLI, `pnpm run view` and the tests import `dist/` |
| The package still runs on Node 20; its tests need Node 22.18 | Node 20 does not strip types; the tests are run by Node as `.ts` |

## Summary

`@openpedd/reader` is TypeScript, compiled by `tsc` to `dist/` with its types; the stack question closes with `DEC-40`.
