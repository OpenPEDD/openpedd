---
title: The data model's view
description: pedd view — the tables as the schema in the code holds them, each met with its entity, and the check that fails when the two drift
owner: Kevin
version: "1.0"
updated: "2026-11-30"
status: draft
---

# The data model's view

## Frame

A product on Supabase and TypeScript already holds its tables in one generated, committed file. The
`entities` view draws what the business works with, written in the spec; **the `data-model` view draws
how it is stored, read from that file**, never copied into `ARCH`, and checks each against the other
([`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md)). It is built by the same reader
([`ARCH-22`](../../foundations/architecture/views.md)), so the same schema gives the same diagram on any
machine. It ends with the tables and the entities in step, and `pedd check` red when they are not.

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Products with a schema that declare `views.data-model` and pass `pedd check` on it | None: no view reads the schema | Every Studio product with code | 2027-03-01 | `pedd check --json`, per product |

## Appetite and out of scope

One week of `build`. Out of scope: reading `supabase/migrations/` in order or the live database; Prisma
and Drizzle schemas, one parser each when a project uses them; drawing or editing a table by hand.

## The view

| `kind` | Shows | Fed by | Loose when |
|---|---|---|---|
| `data-model` | A table per node, with its columns, their type, nullability and key, and the entity it is; a foreign key per edge, labelled with its columns, each end with its cardinality | The schema `views.data-model` names in `workspace.yaml` ([`ENT-16`](../../foundations/domain/workspace.md)), in the schemas it lists, `[public]` by default | A table with no entity and not commented `system`; an entity with types and no table; a field with no column; a foreign key that meets no relation, or a relation that meets no foreign key |

| `format` | Reads | Lacks |
|---|---|---|
| `sql` | The `CREATE TABLE`, `ALTER TABLE … ADD CONSTRAINT … FOREIGN KEY` and `COMMENT ON TABLE` of a schema-only file or folder: Supabase's declarative schemas (`supabase/schemas/`), or `supabase db dump --schema-only` committed as one | — |
| `supabase-ts` | Each table's `Row` and `Relationships` (`columns`, `referencedRelation`, `isOneToOne`) in the `database.types.ts` of `supabase gen types typescript` | Primary keys and comments: tables meet their entities by name only |

A foreign key's end on the referenced table is zero or one when its column is nullable, else one; on
its own table, one when the column is unique or `isOneToOne`, else many.

## How a table meets its entity [#how-a-table-meets-its-entity]

| What | Meets | When |
|---|---|---|
| A table | Its entity | `COMMENT ON TABLE <table> IS 'ENT-nn'`; without one, the entity whose name in `snake_case`, singular or plural, is the table's. `'system'`: a table only the system needs, with no entity ([Domain](../../foundations/domain/index.md#what-is-an-entity)) |
| A column | A field | Their names are equal without case and `_`; a foreign key's column without its `_id` (`supplier_id` → `supplier`) |
| A foreign key | A relation | The field that names the referenced entity, on the entity of the table that holds the key; or a field `ENT-nn[]` on the referenced entity, pointing back |
| A join table | An associative entity | Like any table; one with only its two keys is a relation with no entity, and is not loose |

An entity with no `Type` in its fields is never stored ([Domain](../../foundations/domain/index.md#how-an-entity-is-written))
and needs no table. A mismatch is loose in `data-model`, and in `entities` on the entity's side.

## Flows

### F6 · Check the tables against the entities

| Step | Role | Does |
|---|---|---|
| 1 | Team | Names the schema in `workspace.yaml`: `views: { data-model: { path: supabase/schemas, format: sql } }` |
| 2 | — | The reader builds `data-model` from the schema alone and meets each table with its entity |
| 3 | Team | Runs `pedd check`, or the CI runs it on every PR; it fails on each mismatch the PR adds or touches ([`FR-VEW-09`](prd.md#requirements)) |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · No schema declared | F6.1 | The view is empty, naming `views.data-model`; nothing about tables is loose | `entities` as before |
| Alternate · Adopting a product | F6.1 | `map` declares the schema and proposes one `ENT` per table from it ([map](../map/prd.md#procedure), step 2) | The entities written, then checked |

## Requirements

| ID | Requirement | Why | Role | Criteria | Flow | Status |
|---|---|---|---|---|---|---|
| `FR-VEW-34` | When `workspace.yaml` names a schema under `views.data-model`, the system shall build the `data-model` view from that schema alone: one node per table of the schemas it lists, its columns with their type, nullability and key, and one edge per foreign key with its cardinality | The tables are already in the code; a copy drifts from the first migration ([`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md)) | Team | `AC1` · `AC2` | F6 | `draft` |
| `FR-VEW-35` | The system shall take a table as the entity its `COMMENT ON TABLE` names, else as the entity whose name it is in `snake_case`, singular or plural, and a table commented `system` as one only the system needs | The code that creates a table says what it is; nothing is listed twice | Team | `AC1` | F6 | `draft` |
| `FR-VEW-36` | While `views.data-model` is declared, the system shall take as [loose](prd.md#loose-items) each mismatch of [the view](#the-view) | The domain and the tables drift silently otherwise | Team | `AC1` · `AC2` | F6 | `draft` |
| `FR-VEW-37` | When `--format mermaid` prints `entities` or `data-model`, the system shall draw each relation's end with its cardinality: exactly one, zero or one, or many | `ENT-nn?` is drawn today as exactly one | Team | `AC1` | F6 | `draft` |

## Permissions

| Action | Team |
|---|---|
| `pedd view data-model` | yes |
| `pedd check` | yes |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-VEW-34.AC1` | `supabase/schemas/` with `lot` and `lot_line`, `lot_line.lot_id` not null and referencing `lot.id`; `views.data-model` naming it, `format: sql` | `pedd view data-model --format mermaid`, twice | Both tables with their columns and keys, `lot` one to many `lot_line`; the two outputs identical |
| `FR-VEW-34.AC2` | The same schema as `database.types.ts`, `format: supabase-ts` | `pedd view data-model` | The same tables, columns and foreign keys, with no primary key |
| `FR-VEW-35.AC1` | `COMMENT ON TABLE lot IS 'ENT-05'`; `lot_lines` with no comment and an entity `Lot Line`; `session_token` commented `system` | The view is built | `lot` is `ENT-05`, `lot_lines` is `Lot Line` by its name, `session_token` has no entity and is not loose |
| `FR-VEW-36.AC1` | `ENT-05` with a field `truckNumber` that `lot` has no column for, and a table `price_list` that is no entity | `pedd check` runs | It fails, naming `truckNumber` of `ENT-05` and the table `price_list` |
| `FR-VEW-36.AC2` | A `workspace.yaml` with no `views.data-model` | `pedd check` runs | Nothing about tables is loose; `data-model` is empty, naming `views.data-model` |
| `FR-VEW-37.AC1` | An entity with `quote: ENT-11?`, `supplier: ENT-07` and `lines: ENT-15[]` | `pedd view entities --format mermaid` | The three relations end in zero or one, exactly one and many |

## Sources

[`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md) · [`ARCH-22`](../../foundations/architecture/views.md) · [Domain](../../foundations/domain/index.md#how-an-entity-is-written) · supabase.com/docs/guides/local-development/declarative-database-schemas
