---
title: "DEV-074 · The definition against the code: definition"
description: The request — each item compared with the code, and the checks the items left to build
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
origin: RECLEE-1408
---

# DEV-074 · The definition against the code

**Scope:** `pedd compare`, the `complete` check, what each stage reads and writes, and where something new is written.
**Track:** `full`, on `feat/comparison`.

## What was asked

Kevin, 2026-12-20 to 2026-12-22: know, item by item, whether the definition says what the code does; what is new while building must
reach every place it belongs to; and finish what the items' pages left to build.

## Items

| Item | State | Client's words |
|---|---|---|
| `pedd compare`: tables, actions, routes, names of keys | done | — |
| `complete`: what an item asks for and nobody answered | done | — |
| `build` writes a new word in the glossary, in each language | done | — |
| Tried on two real products, only reading them | done | — |
| Two pieces that do the same; a rule with no test, read by `verify` | deferred | `verify` has no skill yet: its PRD says it |
| Text written in the code: the project's linter | deferred | It is set up in each project |

## Decisions

[`DEC-76`](../../decisions/DEC-76-compared-by-item.md).
