---
title: Moving to Drizzle
description: ARCH-33 · How a product whose tables are in SQL moves them to Drizzle without changing its database, and what stays in SQL
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# ARCH-33 · Moving to Drizzle

Every product uses an ORM ([Data](items/data.md#orm)). One whose tables are in SQL moves with this guide,
**without changing its database**: at the end production has the same tables, and Drizzle holds them. It is
what the OpenPEDD Cloud did, with 48 tables.

## Before starting

| Check | Why |
|---|---|
| The migrations build the whole database from nothing, on a local one | Drizzle reads that one. Production is never read |
| Drizzle is **1.0.0-rc.6 or later**, both packages pinned to the same version | In the same trial the stable 0.45 lost the protection of one table and the condition of one policy, and wrote 11 indexes that do not work |

## The steps

| Step | What is done | It ends when |
|---|---|---|
| 1 | A package for the tables, `packages/db`, with `drizzle-orm` and `drizzle-kit` | It installs |
| 2 | Build the local database with the migrations; `drizzle-kit pull` writes the tables and their state from it | There is one `schema.ts` and one `snapshot.json` |
| 3 | Build a second, empty database from Drizzle alone, and compare both in Postgres' own catalog: tables, columns, constraints, indexes, policies, and which tables have row-level security | Nothing differs, or each difference has its reason written |
| 4 | **A person reviews the protection of each table**: on, with each policy's roles and conditions as they were | Every table is reviewed |
| 5 | Decide who applies the migrations, below, and write it as an `ADR` | It is decided |
| 6 | Name the schema in `workspace.yaml`: `views: { data-model: { path: packages/db/drizzle, format: drizzle } }` ([`ENT-16`](../domain/workspace.md)) | `pedd view data-model` draws the tables |
| 7 | Say what each table is: `COMMENT ON TABLE <table> IS 'ENT-nn'`, or `'system'`, in a migration, for each one its name does not say ([how it is met](../../modules/views/data-model.md#how-a-table-meets-its-entity)) | `pedd check` lists none |
| 8 | CI builds the database from the migrations and fails when it and `schema.ts` differ | A table changed on one side only stops the pull request |

## Who applies the migrations

| Option | When |
|---|---|
| **Drizzle writes each table's SQL, a person completes it, and what applied the migrations before still does** | The product has data, or runs on Supabase: production's history does not move |
| Drizzle writes and applies them | A new product, with nothing in production |

In the first, the state may be one file, with the migrations elsewhere:
`{ path: packages/db/snapshot.json, format: drizzle, comments: supabase/migrations }`.

## What stays in SQL

Functions, triggers and who may read, write or run each thing (`GRANT`). Drizzle does not hold them: they are
written by hand in the same migration. Supabase gives a new table to everyone who enters, so the migration that
creates one takes that back first.

Each service moves its queries when it changes, not all at once. A query that goes as the server skips the
protection of the rows: [Authentication](items/authentication.md) says which ones may.
