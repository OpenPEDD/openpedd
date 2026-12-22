---
title: "DEV-071 · The first draft of a table, and of an entity: definition"
description: The request — OpenPEDD drafts the tables of the entities that have none, and the entity of each table that is none
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
---

# DEV-071 · The first draft of a table, and of an entity

**Scope:** `pedd draft`, in both directions, for Drizzle and for Prisma; and a table that keeps several entities.
**Track:** `full`, on `feat/entity-drafts`.

## What was asked

Kevin, 2026-12-22: go on with all that is pending, after the two readers ([`DEV-070`](../DEV-070/definition.md)).
[Data](../../foundations/architecture/items/data.md) already said each entity becomes a table and a product that exists is read the other way.

## Items

| Item | State | Client's words |
|---|---|---|
| The tables of the entities with none, in the project's ORM | done | — |
| The entity of each table that is none, as files of the spec | done | — |
| A table's comment may name several entities | done | — |
| Tried on a real product: its 19 stored entities to Drizzle and to Prisma, read back, and its tables to entities | done | — |

## Decisions

[`DEC-73`](../../decisions/DEC-73-drafts-between-entities-and-tables.md).
