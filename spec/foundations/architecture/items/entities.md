---
title: Entities
description: An item of Domain · what is kept, and the states each thing goes through
owner: Kevin
version: "1.4"
updated: "2026-12-22"
---

# Entities

An item of **Domain** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What is kept, and the states each thing goes through |
| **Its elements** | Each entity: its fields, its states and the transitions between them, each with what fires it, an action or an event; who may do an action is [Permissions](permissions.md)' ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) |
| **Needs first** | [Processes](processes.md), [Glossary](glossary.md), [Rules](rules.md) |
| **Opens** | From the things the processes handle, named by the glossary and bounded by the rules; from the code too, when the product exists |
| **Done when** | Every thing a process changes is an entity, with its states, and the client recognizes each in their words |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What is kept, and which states it has. Decided by: the client | `answered` |
| Source | [Processes](processes.md), [Glossary](glossary.md), [Rules](rules.md), and the client | `answered` |
| Transformation | Real cases of the client are said as [elementary sentences](#the-method), one thing each. Four controls turn them into entities, fields and relations; what is not one is a field, a list, a calculation, or goes to [Data](data.md) | `answered` |
| Standard | [The form](#the-form), and [when something is an entity or a state](#criteria). The client confirms by reading sentences with their own cases, and the states each thing goes through | `answered` |
| View | [The map, a card per entity and its states](#the-view) | `answered` |
| Freshness | A process handles a new thing, a rule names a state or a field that does not exist, or the code differs. `specify` edits it; `verify` compares it with the code | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The method [#the-method]

Before an entity is written, its data is said with a real case: *Order 34 is Garmín's. Order 34 is delivered on Tuesday.*

| Control | Found | Then |
|---|---|---|
| Compound sentence | It joins two things with *and* | Split it |
| Compound field | One field holds several things, each with data of its own | It is an entity, part of the other |
| Same sentences | Two entities say the same | They may be one: ask |
| Against real cases | One of two or three cases does not fit | A field is missing, or a relation is wrong |

## When it is one [#criteria]

| | It meets all |
|---|---|
| **Entity** | It appears in a process · each one is told apart, by a number of its own or by those it joins · it has data besides its name, or is a list the user changes · it relates to another |
| **State** | Only one at a time · it changes what can be done · it is reached, and left unless it is final |

An amount, a date or an address is a field. A fixed list is the values of a field. A total is a calculation.

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

[How an entity is written](../../domain/index.md#how-an-entity-is-written), and besides:

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| `Examples` | Asked | Tell me two or three real ones | The client confirms by reading them |
| `Required`, per field | Proposed | Can it be missing? | The form and the table |
| `Personal`, per field | Proposed | — | Privacy, and what is erased when a person asks |
| `Computed` | Asked | How is this total worked out? One example | It is never stored; a wrong total is compared with this |
| `Variants` | Asked when some data holds for one kind only | What does one kind need that the other does not? | Fields that are optional in the code, and why |
| `Changes with` | Proposed | — The rule that asks for it | What is saved in one operation |
| `History` | Proposed | Is there more you would need to look back at? | [Below](#history) |

Its relations, its module, the PRDs that use it, who may act on it and its table are computed.

## Deleting, and history [#history]

| Case | What happens |
|---|---|
| Something already used is deleted | It is **archived**: gone from the lists, and what names it stays whole |
| Something never used | It is deleted |
| A person asks for their personal data to be erased | It is erased, archived or not, as `Privacy` says |
| Money, states and permissions change | The history keeps who, when it happened and when it was entered, the value before, and why |
| Anything else changes | Only who made the last change, and when. An entity may ask for more |

## What is checked [#checks]

| Found | By |
|---|---|
| A state with no way in, or a transition to a state that does not exist | `verify`, reading |
| An entity with no example, or a field with no `Personal` answer | `pedd check`, `complete`: a warning ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)), once one of them answers it |
| A difference with the code | [`pedd view data-model`](data.md#checks), shown |

## The view [#the-view]

**The map**, every entity by its name with its relations. **The card** of one, with its direct relations. **Its states**, as a diagram, and beside
it the table, where a missing step shows. The client is shown the sentences and the states, not the map.
