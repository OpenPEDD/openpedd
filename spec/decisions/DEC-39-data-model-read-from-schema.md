---
title: "DEC-39 · The data model is read from the schema in the code; the domain stays written"
description: Where a product's tables are drawn from, how a table meets its entity, and what is checked between the two
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# DEC-39 · The data model is read from the schema in the code; the domain stays written

**Date:** 2026-11-30

| What | Where it lives |
|---|---|
| **Two levels, never merged**: the entities (`ENT-nn`, what the business works with, its why and its states) are written in the spec; the tables (columns, keys, foreign keys) are the schema in the code | [Domain](../foundations/domain/index.md#how-an-entity-is-written) · [`ARCH-24`](../foundations/architecture/definition-map.md), level 14 |
| **The schema is named, not copied**: `views.data-model` in `workspace.yaml` names one file or folder and its format, as `views.security.policies` names the migrations | [`ENT-16`](../foundations/domain/workspace.md) |
| **Two formats first**: `sql`, a schema-only SQL of the final state (Supabase's declarative schemas in `supabase/schemas/`, or `supabase db dump --schema-only`); `supabase-ts`, the `database.types.ts` of `supabase gen types typescript`, which carries the foreign keys and `isOneToOne` but not the primary keys or comments | [the data model's view](../modules/views/data-model.md#the-view) |
| **A table says which entity it is**: `COMMENT ON TABLE <table> IS 'ENT-nn'`; without a comment, the entity whose name it is in `snake_case`, singular or plural. A table only the system needs is commented `system` | [the data model's view](../modules/views/data-model.md#how-a-table-meets-its-entity) |
| **What is checked**: a table with no entity, a stored entity with no table, a field with no column, a foreign key with no relation and a relation with no foreign key, all loose in `pedd check` | [the data model's view](../modules/views/data-model.md#the-view) |
| **Adopting a product**: `map` reads the same schema and proposes one `ENT` per table, its fields and relations taken from it; a model writes only each entity's paragraph | [map](../modules/map/prd.md#procedure), step 2 |

**Why:** a product on Supabase and TypeScript already has its tables in one generated, committed file,
so a diagram of them is a function of that file, like every other view ([`FR-VEW-03`](../modules/views/prd.md#requirements)).
A copy of the tables in `ARCH` drifts from the first migration ([`RULE-01`](../foundations/rules/writing.md#rule-01)).
The entities stay written because the schema does not hold why an entity exists, its states, or the
entities that are never stored; checked against each other, neither drifts silently. Found on InsuNova
and Grupo Origen, whose domains were written before any code, and on Reclee, whose
`database.types.ts` already holds every foreign key.

**Discarded:** reading `supabase/migrations/` in order, which means replaying every `ALTER` and `DROP`
to know the final state; reading the live database when the view is built, which needs credentials and
gives a different `views.json` for the same commit ([`NFR-VEW-01`](../modules/views/prd.md#requirements));
a table → entity map in `workspace.yaml`, a second list of what the schema can say itself; generating
the entities from the schema on every build, which would lose what only the domain holds. Prisma and
Drizzle schemas are left for later, one parser each, when a project uses them.
