---
title: "DEV-070 · The tables read from Prisma: definition"
description: The request — OpenPEDD reads a product's tables from what Prisma keeps, in version 8 and before it, as it does with Drizzle
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
---

# DEV-070 · The tables read from Prisma

**Scope:** the format `prisma` of `views.data-model`, in the view, in `pedd check` and in `pedd init`.
**Track:** `full`, on `feat/prisma-reader`.

## What was asked

Kevin, 2026-12-22: go on with Prisma's reader, once Drizzle's was merged ([`DEV-069`](../DEV-069/definition.md)).

## Items

| Item | State | Client's words |
|---|---|---|
| The tables read from Prisma 8's contract | done | — |
| The tables read from the schema of Prisma 7 and before | done | — |
| `pedd init` finds where Prisma keeps them, from its config | done | — |

## Decisions

[`DEC-72`](../../decisions/DEC-72-prisma-read-from-contract-or-schema.md).
