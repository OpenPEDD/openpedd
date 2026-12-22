---
title: "DEC-71 · The tables are read from what the ORM keeps in the repository"
description: Which file of Drizzle the tables are read from, what stops a pull request and what is only shown, and the formats withdrawn
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-71 · The tables are read from what the ORM keeps in the repository

**Date:** 2026-12-22 · Amends [`DEC-39`](DEC-39-data-model-read-from-schema.md): its two formats and what is loose · Follows [`DEC-68`](DEC-68-domain-and-architecture-items.md): always an ORM, no SQL reader

| Decided | Why |
|---|---|
| **Drizzle's tables are read from the state it writes beside each migration** (`snapshot.json`), never from `schema.ts` and never from a database ([the view](../modules/views/data-model.md#the-view)) | It is committed, so the same commit gives the same view on any machine and in the Cloud ([`NFR-VEW-01`](../modules/views/prd.md#requirements)). No code of the product is run |
| **Both ways Drizzle keeps it are read**: the whole schema in each state (0.x); the whole in the first and only what changed in the rest (1.0), replayed as Drizzle does | A project moves from one to the other without touching `workspace.yaml` |
| **`sql` and `supabase-ts` are withdrawn**, neither was built. A project in SQL [moves to Drizzle](../foundations/architecture/drizzle.md); until then it is not comparable | One reader per ORM, and no second reader for a form nobody is to stay in |
| **`pedd check` fails on what the code has and the spec never says**: a table that is no entity, a comment naming an entity that does not exist, a table with no protection | They are the ones nobody would notice |
| **What is missing in the code is shown, never fails**, and so is a field that differs | An entity is written before its table, on the same branch. The comparison that stops a merge is `verify`'s |
| **Only what the change adds fails**: a table already there warns, even when a new migration changes the file that holds it | A product that starts naming its schema is told of all of it, and none of its pull requests stop |
| **A table with its protection on and no policy counts as protected** | The database answers it to nobody |
| **`security` takes the tables and their policies from the same schema** when no `security.policies` is named | The same thing is not named twice |

**Discarded:** running `schema.ts`, which executes the product's code and needs its dependencies; reading it as
text, since a table may be built by a function; a copy in `.pedd/`, a second file that ages.

**Left:** Prisma keeps no such state, only its `schema.prisma`: its reader is a change of its own.
