---
title: "DEV-068 · The code's folders: definition"
description: The request — one file per command, and folders whose imports point one way, held by tests, with no change in what OpenPEDD does
owner: Ignacio
version: "0.1"
updated: "2026-12-22"
status: draft
---

# DEV-068 · The code's folders

**Scope:** where each file of `packages/cli` and `packages/reader` lives. What `pedd` gives stays the same.
**Track:** `chore`, on a `refactor/` branch, chained on DEV-067.

## What was asked

Ignacio, 2026-12-21: each command in its file, and the reader's model without its views, so the layout holds
without anyone remembering it.

## Items

| Item | State | Client's words |
|---|---|---|
| `cli`: `commands/`, `checks/`, `lib/` and `branch/` | done | — |
| `reader`: `model/` and `map/` | done | — |
| A test in each package fails when an import points the wrong way | done | — |

## Decisions

None: the layout is held by its tests. Writing it in the architecture is for later.
