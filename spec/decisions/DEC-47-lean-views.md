---
title: "DEC-47 · Nine views: the ones someone opens to decide"
description: pedd view keeps entities, states, activity, sequence, security, context, prd, glossary and stages; the activity loops back and forks; the other nine go
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# DEC-47 · Nine views: the ones someone opens to decide

**Date:** 2026-12-03

| View | Now | Why |
|---|---|---|
| `entities` · `states` | Kept | The core of the definition ([`DEC-46`](DEC-46-lean-definition.md)) |
| `activity` | Kept, better ([`FR-VEW-15`](../modules/views/business.md#requirements)): an alternate's `Ends in` naming a step returns there (a loop or a merge); the decision shows each guard, `[else]` on the main path; steps `3a` · `3b` run in parallel, between a fork and a join | Every alternate ended the process, so rework could not be drawn |
| `sequence` | New: one diagram per `#### Sequence` block of a flow | [`DEC-46`](DEC-46-lean-definition.md) |
| `security` · `context` | Kept | Who may do what, and what talks to what, are read before every build |
| `prd` | Kept | A PRD's flows, requirements and criteria in one place |
| `glossary` | Kept | The client checks the names first, in their language and with a search; the viewer is what a client reads |
| `stages` | Kept | The client and the team see where the work stands without ticking it by hand ([`DEC-31`](DEC-31-client-stages.md)) |
| `decisions` | Gone | A graph of what cites what; the decisions folder answers it |
| `code` | Gone, with the code index | Agents search the code; an index regenerated on each merge is upkeep |
| `business` · `org` · `use-cases` | Gone | Their sources left the definition ([`DEC-46`](DEC-46-lean-definition.md)); the to-be table is read as it is |
| `rules` · `stories` · `risks` | Gone | Lists, readable in their files; their checks stay in `pedd check` |
| `trace` · `changes` | Gone | Their sources left with the records ([`DEC-49`](DEC-49-lean-records.md)) |

**Why:** a view is kept when someone opens it before deciding. Each kind is a module of the reader to
keep working; nine nobody opened are nine to maintain.
