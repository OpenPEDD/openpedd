---
title: Entities
description: An item of Domain · what is kept, and the states each thing goes through
owner: Kevin
version: "1.1"
updated: "2026-12-21"
---

# Entities

An item of **Domain** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What is kept, and the states each thing goes through |
| **Its elements** | Each entity: its fields, its states and the transitions between them, each with what fires it, an action or an event; who may do an action is [Permissions](permissions.md)' ([`DEC-68`](../../../decisions/DEC-68-one-place-per-datum.md)) |
| **Needs first** | [Processes](processes.md), [Glossary](glossary.md), [Rules](rules.md) |
| **Opens** | From the things the processes handle, named by the glossary and bounded by the rules; from the code too, when the product exists |
| **Done when** | Every thing a process changes is an entity, with its states, and the client recognizes each in their words |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What is kept, and which states it has. Decided by: the client | `answered` |
| Source | [Processes](processes.md), [Glossary](glossary.md), [Rules](rules.md), and the client | `answered` |
| Transformation | — | `unanswered` |
| Standard | — | `unanswered` |
| View | — | `unanswered` |
| Freshness | — | `unanswered` |
