---
title: The data model's view
description: pedd view — the tables as the ORM keeps them in the code, each beside its entity, with the four answers, and what fails pedd check
owner: Kevin
version: "1.2"
updated: "2026-12-22"
status: draft
---

# The data model's view

## Frame

A product with an ORM already holds its tables in a committed file. The `entities` view draws what the
business works with, written in the spec; **the `data-model` view draws how it is stored, read from that
file**, never copied into `ARCH`, and compares the two
([`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md),
[`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md)). It is built by the same reader
([`ARCH-22`](../../foundations/architecture/views.md)), so the same commit gives the same diagram on any
machine. A person resolves each difference; nothing is copied by itself.

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Products with a schema that declare `views.data-model` and pass `pedd check` on it | None: no view reads the schema | Every Studio product with code | 2027-03-01 | `pedd check --json`, per product |

## Appetite and out of scope

One week of `build`. Out of scope: a product whose tables are in SQL, which [moves to Drizzle](../../foundations/architecture/drizzle.md)
first; the live database; Prisma over MongoDB, which has no tables; drawing or editing a table by hand; the
comparison that stops a merge, which is `verify`'s.

## The view

| `kind` | Shows | Fed by | Loose when |
|---|---|---|---|
| `data-model` | A table per node, with its columns, their type, nullability and key, its protection and the entity it is; a foreign key per edge, labelled with its columns, each end with its cardinality; and [the comparison](#the-comparison) | What the ORM keeps, named by `views.data-model` in `workspace.yaml` ([`ENT-16`](../../foundations/domain/workspace.md)), in the schemas it lists, `[public]` by default | A table that is no entity, no join and not `system`; a comment naming an entity that does not exist; a state that cannot be read. In `security`, a table with no protection |

| `format` | Reads | The entity's name in the comment |
|---|---|---|
| `drizzle` | The `snapshot.json` Drizzle writes beside each migration: `path` is its folder, or the one file. In 0.x each holds the whole schema, and the last is read; in 1.0 the first does and the rest say what changed, replayed in order | In the `.sql` of the same folder, or of `comments`, a folder of migrations elsewhere |
| `prisma` | From version 8, the `contract.json` that `prisma contract emit` writes: `path` is the file or its folder. Before, `schema.prisma`, or a folder with several, turned into tables as Prisma does: a list on each side is a join table. Each table's protection is then in the `.sql` of `migrations/`, beside the schema, or of `comments` ([`DEC-72`](../../decisions/DEC-72-prisma-read-from-contract-or-schema.md)) | In a `///` above the model; for a contract, in the `.prisma` beside it, or in `comments`; else in the same `.sql` |

A foreign key's end on the referenced table is zero or one when its column is nullable, else one; on
its own table, one when the column is unique, else many.

## How a table meets its entity [#how-a-table-meets-its-entity]

| What | Meets | When |
|---|---|---|
| A table | Its entity | `COMMENT ON TABLE <table> IS 'ENT-nn'`, or in Prisma `/// ENT-nn` above its model; without one, the entity whose name in `snake_case`, singular or plural, is the table's, also in `snake_case`. `'system'`: a table only the system needs, with no entity ([Domain](../../foundations/domain/index.md#what-is-an-entity)) |
| A column | A field | Their names are equal without case and `_`; a foreign key's column without its `_id` (`supplier_id` or `supplierId` → `supplier`) |
| A foreign key | A relation | The field that names the referenced entity, on the entity of the table that holds the key; or a field `ENT-nn[]` on the referenced entity, pointing back |
| A join table | An associative entity | Like any table; one with only its two keys is a relation with no entity, and is not loose |

An entity with no `Type` in its fields is never stored ([Domain](../../foundations/domain/index.md#how-an-entity-is-written))
and needs no table.

## The comparison [#the-comparison]

One row per stored entity, per field and per column no field says, with one of
[four answers](../../foundations/architecture/items/data.md#against-the-code):

| Answer | When | `pedd check` |
|---|---|---|
| `current` | Both have it, and a relation points to the same entity and may be empty in both or in neither | — |
| `different` | Both have it, and the relation does not | Shown |
| `missing in the code` | An entity with no table, a field with no column | Shown: it is written before its table |
| `undocumented` | A table that is no entity; a column no field says, except `id`, `created_at` and `updated_at`, in either form | The table fails; the column is shown |
| `not comparable` | A field the entity says is derived | — |

A field's type is not compared: the spec says *text* or *money*, not Postgres' own.

## Flows

### F6 · Check the tables against the entities

| Step | Role | Does |
|---|---|---|
| 1 | Team | Names the schema in `workspace.yaml`: `views: { data-model: { path: packages/db/drizzle, format: drizzle } }`; `pedd init` asks for it |
| 2 | — | The reader builds `data-model` from the schema alone and meets each table with its entity |
| 3 | Team | Runs `pedd check`, or the CI runs it on every PR; it fails on what the PR adds, and warns of what was there ([`FR-VEW-09`](prd.md#requirements)) |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · No schema declared | F6.1 | The view is empty, naming `views.data-model`; nothing about tables is loose | `entities` as before |
| Alternate · The tables are in SQL | F6.1 | The team [moves them to Drizzle](../../foundations/architecture/drizzle.md) | F6.1 |
| Alternate · Adopting a product | F6.1 | `map` declares the schema and proposes one `ENT` per table from it ([map](../map/prd.md#procedure), step 2) | The entities written, then checked |

## Requirements

| ID | Requirement | Why | Role | Criteria | Flow | Status |
|---|---|---|---|---|---|---|
| `FR-VEW-34` | When `workspace.yaml` names a schema under `views.data-model`, the system shall build the `data-model` view from that schema alone: one node per table of the schemas it lists, its columns with their type, nullability and key, and one edge per foreign key with its cardinality | The tables are already in the code; a copy drifts from the first migration ([`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md)) | Team | `AC1` · `AC2` · `AC3` · `AC4` | F6 | `draft` |
| `FR-VEW-35` | The system shall take a table as the entity its comment names, else as the entity whose name it is in `snake_case`, singular or plural, and a table commented `system` as one only the system needs | The code that creates a table says what it is; nothing is listed twice | Team | `AC1` · `AC2` · `AC3` | F6 | `draft` |
| `FR-VEW-36` | While `views.data-model` is declared, the system shall give each entity, field and column one of [the four answers](#the-comparison), and take as [loose](prd.md#loose-items) what [the view](#the-view) lists; `pedd check` shall fail on the loose items the change adds and warn of those the base already had, whatever else changed in the schema's file | The domain and the tables drift silently otherwise; a migration changes that file each time | Team | `AC1` · `AC2` · `AC3` · `AC4` · `AC5` · `AC6` | F6 | `draft` |
| `FR-VEW-37` | When `--format mermaid` prints `entities` or `data-model`, the system shall draw each relation's end with its cardinality: exactly one, zero or one, or many | `ENT-nn?` is drawn today as exactly one | Team | `AC1` | F6 | `draft` |
| `FR-VEW-41` | While `views.data-model` is declared and `views.security.policies` is not, the system shall take each table and its policies for `security` from the same schema, and as loose a table whose rows the database does not filter | A table with no protection stops the PR ([Data](../../foundations/architecture/items/data.md#two-barriers)) | Team | `AC1` · `AC2` | F6 | `draft` |

## Permissions

| Action | Team |
|---|---|
| `pedd view data-model` | yes |
| `pedd check` | yes |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-VEW-34.AC1` | A folder of Drizzle 1.0 with a table and a column renamed, a table dropped, and two migrations made on two branches from the same one | `pedd view data-model` | The tables as Drizzle itself rebuilds them, with their columns, keys, foreign keys and policies |
| `FR-VEW-34.AC2` | A folder of Drizzle 0.x with two migrations and tables in `public` and `private` | The view is built | The last state is read, and only the tables of `public` |
| `FR-VEW-34.AC3` | A schema of Prisma 7 with two Postgres schemas, names mapped, a key and a foreign key of two columns, and lists on both sides, one of a model with itself | The view is built | Each table with the columns, types, keys and foreign keys of the SQL Prisma writes for it |
| `FR-VEW-34.AC4` | A contract of Prisma 8 with two Postgres schemas, a policy and a table protected with none | The view is built from the contract alone | Its tables, columns, keys, foreign keys, policies and protection |
| `FR-VEW-35.AC1` | `COMMENT ON TABLE vacancy IS 'ENT-01'`, the table then renamed; `invoices` with no comment and an entity `Invoice`; `session_token` commented `system`; a table with only two keys; `price_list`, that is nothing; one whose comment names an entity nobody wrote | The view is built | The first is `ENT-01`, `invoices` is `Invoice`, the next two have no entity and are not loose; `price_list` and the last are |
| `FR-VEW-35.AC2` | Prisma models with `/// ENT-01` and `/// system` above them, and one whose table a migration comments | The view is built | Each is what is said of it |
| `FR-VEW-35.AC3` | Prisma models `JobPost` and `Invoice` with a column `jobPostId`, and no comment | The view is built | They are the entities `Job Post` and `Invoice`, and the relation is `current` |
| `FR-VEW-36.AC1` | An entity with a field its table has no column for, a table with a column no field says, and a relation of many held on the other side | The view is built | `missing in the code`, `undocumented` and `current`, and none is loose |
| `FR-VEW-36.AC2` | A `workspace.yaml` with no `views.data-model` | `pedd check` runs | Nothing about tables is loose; `data-model` is empty, naming `views.data-model` |
| `FR-VEW-36.AC3` | A field `ENT-02` whose column may be empty | The view is built | `different`; `current` once the column may not be |
| `FR-VEW-36.AC4` | A base with a table that is no entity and has no protection, and a branch that adds another | `pedd check --against` the base | It fails naming the new one only; the old one warns |
| `FR-VEW-36.AC5` | A branch that starts naming the schema the base already had | `pedd check --against` the base | Every table that is no entity warns, and it passes |
| `FR-VEW-36.AC6` | A branch that adds two Prisma models, one of them `/// system` and protected in its migration | `pedd check --against` the base | It fails naming the other one only |
| `FR-VEW-37.AC1` | An entity with `quote: ENT-11?`, `supplier: ENT-16` and `lines: ENT-15[]` | `pedd view entities --format mermaid` | The three relations end in zero or one, exactly one and many |
| `FR-VEW-41.AC1` | A table with a policy, one with none and its row-level security on, and one with it off | The view is built | Only the last is loose, in `security` |
| `FR-VEW-41.AC2` | A schema of Prisma 7 whose migrations turn the protection on for one table and not for another, and a table no migration makes | The view is built | The first is protected, with its policies; the second is loose; nothing is said of the third |

## Sources

[`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md) · [`ARCH-22`](../../foundations/architecture/views.md) · [Domain](../../foundations/domain/index.md#how-an-entity-is-written) · [`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md) · [`DEC-72`](../../decisions/DEC-72-prisma-read-from-contract-or-schema.md) · drizzle-kit 0.31.5 and 1.0.0-rc.6, their output and how they rebuild it · Prisma 7.10.1, the SQL it writes from a schema, and 8.0.0-rc.45, its contract
