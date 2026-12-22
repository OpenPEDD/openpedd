---
title: "DEV-067 · The code cleaned up: definition"
description: The request — bugs fixed, dead code out, the scripts in TypeScript, one Markdown reader, one file per check and Biome, with no change in what OpenPEDD does
owner: Ignacio
version: "0.1"
updated: "2026-12-22"
status: draft
---

# DEV-067 · The code cleaned up

**Scope:** how the code of `packages/`, `scripts/`, `template/scripts/` and the skills' scripts is written. What
`pedd` gives stays the same.
**Track:** `chore`, on a `refactor/` branch.

## What was asked

Ignacio, 2026-12-21: order the code before it grows, with the same output. Kevin, 2026-12-22: the scripts may be
TypeScript, and a change branch may be named `refactor/`.

## Items

| Item | State | Client's words |
|---|---|---|
| Five bugs of the reader and the CLI fixed; dead code out | done | — |
| The scripts in TypeScript, run by Node with no build | done | — Kevin: "Sí" |
| One Markdown reader; one file per check | done | — |
| Biome lints and formats, in CI | done | — |
| `refactor/` as a name of a change branch ([`ARCH-06`](../../foundations/architecture/branches.md#the-branch)) | done | — Kevin: "Sí, sumamos refactor/" |
| `@openpedd/reader` 0.26.0 · `@openpedd/cli` 0.30.0 | done | — |

## Decisions

In [`DEC-70`](../../decisions/DEC-70-scripts-in-typescript.md).
