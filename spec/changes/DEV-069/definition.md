---
title: "DEV-069 · The tables read from Drizzle: definition"
description: The request — OpenPEDD reads a product's tables from what Drizzle keeps, compares them with the entities, and pedd init asks which ORM it uses
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
---

# DEV-069 · The tables read from Drizzle

**Scope:** the `data-model` view, what `pedd check` says of the tables, the question of `pedd init`, and the guide to move from SQL.
**Track:** `full`, on `feat/orm-reader`.

## What was asked

Kevin, 2026-12-22: finish Drizzle in the framework before the development cycle. Drizzle first, Prisma after.

## Items

| Item | State | Client's words |
|---|---|---|
| The tables read from Drizzle's state, 0.x and 1.0 | done | — |
| The `data-model` view, with the four answers | done | — |
| `pedd check` fails on a new table with no entity or no protection | done | — |
| `pedd init` asks the ORM | done | — |
| The guide to move a product from SQL to Drizzle | done | — |
| Prisma's reader | later, a change of its own | — |

## Decisions

[`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md).
