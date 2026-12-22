---
title: Screens and Navigation
description: An item of Product · what each role opens, and how it gets there
owner: Kevin
version: "1.3"
updated: "2026-12-22"
---

# Screens and Navigation

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What each role opens, and how it gets there |
| **Its elements** | Sections, screens, tabs, the permission of each, and where each role lands |
| **Needs first** | [Roles](roles.md), [Processes](processes.md), [Entities](entities.md), [Modules](modules.md), [Use Cases](use-cases.md) |
| **Opens** | From the roles, the processes, the entities, the proposed modules and the use cases: each one happens on a screen |
| **Done when** | Each role's day was walked through it, and the client clicked it ([`ARCH-30`](../screens.md)) |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What each role opens and how it gets there. Decided by: the client, walking it | `answered` |
| Source | [Roles](roles.md), [Processes](processes.md), [Entities](entities.md), [Modules](modules.md), [Use Cases](use-cases.md), and the client | `answered` |
| Transformation | **Something gets a screen of its own when someone looks for it on its own, it has states of its own, or different roles see it**; otherwise it goes inside another screen. Each role's day is walked in order | `answered` |
| Standard | [The screen map](../screens.md), with what each role opens it for and where it is reached from | `answered` |
| View | [The product as each role sees it](#the-view) | `answered` |
| Freshness | A role, a module or a flow changes. `specify` changes the map; `verify` checks it against the PRDs | `answered` |

Decided by Kevin ([`DEC-66`](../../../decisions/DEC-66-six-items.md)).

## The form [#the-form]

[`ARCH-30`](../screens.md) holds its tables, `Screens` and `Landing`, and a third:

| `## Purpose` | Filled | What is asked |
|---|---|---|
| Screen | Read | — From `Screens` |
| Role | Read | — Each role that opens it |
| Opens it to | Asked | What do you come here to do? |
| Reached from | Proposed | — The screen or the action that opens it |

## What is checked [#checks]

| Found | By |
|---|---|
| What `screens` checks today | [`ARCH-30`](../screens.md) |
| A screen with no `Purpose` row | `pedd check`, `complete`: a warning ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)), once the map has a `Purpose` |

## The view [#the-view]

Pick a role: the menu as it sees it, and its day in order. Open a screen: its picture and its PRDs.
