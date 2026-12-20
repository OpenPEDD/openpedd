---
title: Modules
description: An item of Product · which areas there are, and what each one owns
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# Modules

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Which areas there are, and what each one owns |
| **Its elements** | Each module: what it is for, the entities it owns, and its place in the order of construction |
| **Needs first** | [Processes](processes.md), [Entities](entities.md), [Use Cases](use-cases.md) |
| **Opens** | Proposed by grouping the use cases that work on the same entities; closed after walking the [Screens and Navigation](screens-and-navigation.md) ([`DEC-54`](../../../decisions/DEC-54-screen-map-before-prds.md)) |
| **Done when** | Every entity has one owner, and the client confirmed the cut and its order |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Which areas there are, and in what order they are built. Decided by: the team proposes, the client closes | `answered` |
| Source | [Processes](processes.md), [Entities](entities.md), [Use Cases](use-cases.md), and the client | `answered` |
| Transformation | The use cases that work on the same entities are grouped. **Each entity has one owner, and a usual change touches one module**: three real changes are tried, and two modules that most of them touch together become one ([the change test](https://milanjovanovic.tech/blog/module-boundaries-bounded-contexts)) | `answered` |
| Standard | [The form](#the-form). One owner per entity; each module says what it is for and its order | `answered` |
| View | [The modules and their entities](#the-view) | `answered` |
| Freshness | A new entity, or a change that touches two modules again and again. `specify` moves the cut; `verify` reads what each change touched | `answered` |

Decided by Kevin ([`DEC-66`](../../../decisions/DEC-66-six-items.md)).

## The form [#the-form]

`modules/<module>/README.md`, and the order in `modules/README.md`.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| Name | Proposed | — An area of the business, such as Sales | The menu and the code |
| What it is for | Proposed, confirmed | What does this area do for the business? | Knowing what goes in |
| Its entities | Proposed | — The ones it owns | One owner each |
| Its order | Proposed, confirmed | What do you need working first? | The roadmap |

## What is checked [#checks]

| Found | By |
|---|---|
| An entity with no owner, or with two | **To build:** `pedd check`, fails |
| A module with no screen | `screens`, today ([`ARCH-30`](../screens.md)) |

## The view [#the-view]

The modules in their order, each with its entities and its screens.
