---
title: "DEC-72 · Prisma's tables are read from its contract, or from its schema before version 8"
description: Which file of Prisma the tables are read from in each version, where each table's protection and its entity are said, and what is not read
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-72 · Prisma's tables are read from its contract, or from its schema before version 8

**Date:** 2026-12-22 · Completes [`DEC-71`](DEC-71-schema-read-from-the-orm.md), which left Prisma's reader for later · Follows [`DEC-68`](DEC-68-domain-and-architecture-items.md): Prisma is the second ORM

| Decided | Why |
|---|---|
| **From Prisma 8, the tables are read from `contract.json`**, never from what it was made from | Prisma writes it with the tables resolved and it is committed, as Drizzle's state is. The contract may be written in TypeScript, which is never run |
| **Up to Prisma 7, from `schema.prisma`**, one file or a folder of them | Those versions commit nothing else. It is data, not code: reading it runs nothing |
| **One `format`, `prisma`, for every version**; the file says which one it is | A project moves to 8 by changing the path |
| **What each table is, is said with `///` above its model** ([how it is met](../modules/views/data-model.md#how-a-table-meets-its-entity)): `/// ENT-nn`, or `/// system`; else with `COMMENT ON TABLE` in the migrations | It is where Prisma documents a model, and the table's name is beside it |
| **Up to 7, each table's protection is read from the SQL of its migrations**; from 8, from the contract | Prisma 7 has no place for row-level security. Only those statements are read: the tables never come from SQL, as [`DEC-68`](DEC-68-domain-and-architecture-items.md) asks |
| **A table no migration makes is not said to be unprotected**: nothing is said | A database kept with `db push` has no migrations to read |
| **What fails and what warns is the same as with Drizzle** | It is one rule for the product, whatever its ORM |
| **MongoDB is not read** | It has no tables to compare |

**Discarded:** Prisma's own parser, which each version changes and would weigh on every install of `pedd`;
reading a contract's source when the contract is there, two answers for one question.

**Left:** Prisma 8 is a release candidate on this date. If its contract changes, the reader says it does not know
the file, and never guesses.
