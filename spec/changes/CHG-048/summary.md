---
title: "CHG-048 · The data model from the schema: summary for Kevin"
description: One page — the tables are read from the schema in the code, checked against the written entities, and drawn with their cardinality
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# CHG-048 · The data model from the schema

Stage: `specify`. Asked: our projects use Supabase and TypeScript, so the entity diagram should come
out of the schema, deterministic and easy to repeat, and a product we adopt should be read from its
schema. Today the `entities` view is drawn only from the `ENT` files written by hand (Grupo Origen: 19
entities, 34 relations; InsuNova: 27 and 79); no view reads the tables, and the data model is prose
in `ARCH`.

| What | Where |
|---|---|
| **The entities stay written; the tables are read from the schema**, named in `workspace.yaml`; a table says its entity in a comment; the two are checked against each other | [`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md) |
| A nineteenth view, `data-model`: how it reads the schema, how a table meets its entity, what it marks as loose | [the data model's view](../../modules/views/data-model.md), `FR-VEW-34` to `FR-VEW-36`; one row in [views](../../modules/views/prd.md#the-views) and [`ARCH-22`](../../foundations/architecture/views.md#how-each-kind-reads-its-source) |
| Relations drawn with their cardinality: `ENT-nn?` is zero or one, not one, as Mermaid draws it today | [the data model's view](../../modules/views/data-model.md#requirements), `FR-VEW-37` |
| `views.data-model` in the workspace, and its line in the template | [`ENT-16`](../../foundations/domain/workspace.md), `template/workspace.yaml` |
| A stored entity has its table | [Domain](../../foundations/domain/index.md#how-an-entity-is-written) |
| The data model lives in the code | [`ARCH-24`](../../foundations/architecture/definition-map.md), level 14 · [architect](../../modules/architect/prd.md#procedure), step 12 |
| `map` proposes the entities from the schema of a product it adopts | [map](../../modules/map/prd.md#procedure), step 2 |

Not done: the reader does not build `data-model` yet, nor the Mermaid fix; `map` was not run on a
schema. InsuNova and Grupo Origen have no schema yet: their first migrations are written from their
entities, each table commented with its `ENT`, and then `views.data-model` is declared. Reclee's
`database.types.ts` is the first file to try it on.
