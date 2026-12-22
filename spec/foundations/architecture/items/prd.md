---
title: PRD
description: An item of Product · what the system does for each purpose, and how it is proved
owner: Kevin
version: "1.4"
updated: "2026-12-22"
---

# PRD

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What the system does for each purpose, and how it is proved |
| **Its elements** | Per module: flows, requirements, criteria, the actions it takes (who may do each is [Permissions](permissions.md)'), contracts and variations ([what a PRD holds](../definition-map.md#what-a-prd-holds)) |
| **Needs first** | [Processes](processes.md), [Rules](rules.md), [Entities](entities.md), [General Requirements](general-requirements.md), [Design System](design-system.md), [Modules](modules.md), [Use Cases](use-cases.md), [Screens and Navigation](screens-and-navigation.md), [Permissions](permissions.md) |
| **Opens** | One module at a time, from everything above it in Product, the processes, rules and entities |
| **Done when** | Every requirement has its criteria, and the client confirmed them as examples |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What the system does, and how it is proved. Decided by: the client | `answered` |
| Source | [Processes](processes.md), [Rules](rules.md), [Entities](entities.md), [General Requirements](general-requirements.md), [Design System](design-system.md), [Modules](modules.md), [Use Cases](use-cases.md), [Screens and Navigation](screens-and-navigation.md), [Permissions](permissions.md), and the client | `answered` |
| Transformation | What the client says is kept in the PRD's `## Notes` while it is `draft`: what was said, by whom, when, and what to ask. Approved, the notes become flows, requirements and criteria, and leave; git keeps them | `answered` |
| Standard | [The sections of a PRD](../../../modules/README.md), and [what this item adds](#the-form) | `answered` |
| View | [The flow, and requirement · criterion · test](#the-view) | `answered` |
| Freshness | A flow, a rule or an entity it uses changes. `specify` edits it; `verify` proves it | `answered` |

Decided by Kevin ([`DEC-66`](../../../decisions/DEC-66-six-items.md)).

## The form [#the-form]

Besides the sections every PRD has:

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| `## Notes`, while `draft` | Asked | — What was said, by whom, when, and what is missing | Nothing said is lost |
| `When` of a requirement: `now` · `later` | Asked | Do you need this in this delivery? | What is built and proved now; `later` is neither |
| Who it tells | Asked always, written when there is someone | Should someone be told when this happens? | The mails and notices |
| Whether it uses AI | Asked always, written when it does | Does any step decide or write with AI? | Cost and review |

A `draft` PRD cannot be built ([`RULE-18`](../../rules/cycle.md#rule-18)).

## What is checked [#checks]

| Found | By |
|---|---|
| A `specified` PRD that still has `## Notes` | `pedd check`, `complete`: fails ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)) |
| A requirement `now` with no criterion | `pedd check`, today: every `FR` has one |
| A criterion no test names | `pedd status`, and `criteria` while it is built. Whether it passes is the test run's to say |

## The view [#the-view]

**The flow with its paths**, drawn from its steps when [a test](../definition-map.md#when-a-diagram-is-drawn) asks. **Then requirement, criterion and test**, so what is left unproved shows.
