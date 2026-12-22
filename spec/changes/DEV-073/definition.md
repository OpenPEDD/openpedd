---
title: "DEV-073 · The development cycle: definition"
description: The request — the relations between items as data, and what a change leaves to review read from the branch
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
origin: RECLEE-1407
---

# DEV-073 · The development cycle

**Scope:** the derivations as data, the kinds of development, the propagation of a change, `pedd affected`, `pedd status` and the `coverage` check.
**Track:** `full`, on `feat/development-cycle`.

## What was asked

Kevin, 2026-12-15 to 2026-12-22: from any change, know which items it touches, what is left to review and which stages run, from one
list of relations; and carry on deciding what was open, to be corrected at the end.

## Items

| Item | State | Client's words |
|---|---|---|
| The derivations in one place, and the items' order read from them | done | — |
| `pedd affected`: the kind, what changed, what is left, where branches cross | done | — |
| `pedd status`: what is written, what is missing and the next step | done | — |
| `pedd check` warns: `coverage` | done | — |
| Tried on a copy of a real project: an entity, a rule and a permission changed | done | — |
| The interview asks by the three deliveries | deferred | Until a real client is defined with them |

## Decisions

[`DEC-75`](../../decisions/DEC-75-derivations-and-impact.md).

## No impact

| Changed | In | Why |
|---|---|---|
| `ENT-06` | `all` | It gains `origin`; its states, which `FR-VEW-08` draws, are the same |
