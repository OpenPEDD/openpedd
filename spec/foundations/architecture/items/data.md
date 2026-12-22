---
title: Data
description: An item of Architecture · whose each row is, and what protects it
owner: Kevin
version: "1.4"
updated: "2026-12-22"
---

# Data

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Whose each row is, and what protects it |
| **Its elements** | Each table, its owner and what protects it; the tables themselves are read from the code |
| **Needs first** | [Entities](entities.md), [Permissions](permissions.md), [Environments](environments.md), [PRD](prd.md) |
| **Opens** | One module at a time, from the entities, the permissions, the environments and the PRD |
| **Done when** | Every table has its owner and its protection |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Whose each row is and what protects it. Decided by: the team | `answered` |
| Source | [Entities](entities.md), [Permissions](permissions.md), [Environments](environments.md), [PRD](prd.md), and the team | `answered` |
| Transformation | Each entity becomes a table, and each relation with data of its own too; the team says whose each row is and what protects it. A product that exists is read the other way: its tables propose the entities, and a person completes them. [`pedd draft`](../../../modules/views/data-model.md#the-drafts) writes the first draft of either | `answered` |
| Standard | [The form](#the-form). Always with an ORM; access is controlled [in the system and in the database](#two-barriers) | `answered` |
| View | The tables with their owner and protection, drawn from the schema, each beside its entity | `answered` |
| Freshness | The schema, an entity or a permission changes. `architect` edits it; `verify` compares it with the code | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

The tables are read from the code, never written twice. The `Tables` of the `Security Policy` ([`ENT-02`](../../domain/foundation.md#tables-the-views-read)) add what the code cannot say.

| Field | Filled | What is answered |
|---|---|---|
| `Table` | Read | It has a key |
| What it holds | Proposed | An entity, a join, or `system`, said in the schema |
| `Owner` | Proposed | A person, a group, both or `shared`, and which column says it. [Permissions](permissions.md) take *own* and *own unit* from here |
| `Protected by` · `Rule` | Read | Which rows each role may see and change |

| In Domain | In the database |
|---|---|
| An entity | A table |
| A simple field; one with parts, such as an address | A column; several in its owner's table |
| One to many | A column on the side of the many |
| Many to many | A join table, an entity only when it has data of its own |
| A fixed list | The values a column admits, controlled by the database |

## Two barriers [#two-barriers]

Who sees each row is controlled in the system **and** in the database, with the same action of the matrix: it is a second barrier, not another rule.
**A table with no protection written stops the PR.** The protection does nothing if the system connects as a user who can skip it, so
[Authentication](authentication.md) says which one it uses, and it is tried with each role.

## Always an ORM [#orm]

**Drizzle** by default, or **Prisma**. The schema is one format, and its types come from it. Both are read: Drizzle's state beside each migration, and
Prisma's `contract.json`, or its `schema.prisma` before version 8 ([`DEC-72`](../../../decisions/DEC-72-prisma-read-from-contract-or-schema.md)).

| Project | What is done |
|---|---|
| New | Starts with it |
| One that exists in SQL | **Moves now, OpenPEDD Cloud first.** Drizzle reads the database and writes the first schema; a person reviews it, the protection of each table above all: [the guide](../drizzle.md) |
| Until it moves | Its tables are not read; against its entities it says `not comparable`, never *current* |

## Against the code [#against-the-code]

| Found | It says |
|---|---|
| In the entity and not in the code | `missing in the code` |
| In the code and not in an entity, once joins and `system` tables are apart | `undocumented` |
| In both | `current`, or `different`, field by field |
| What the code cannot prove, such as what a state means | `not comparable` |

A person resolves each difference; nothing is copied by itself.

## What is checked [#checks]

| Found | By |
|---|---|
| A table with no owner, once another says its own | `pedd check`, today |
| A table with no protection | `pedd check`, fails |
| A table that is no entity, no join and not `system` | `pedd check`, fails |
| The four answers above | [`pedd view data-model`](../../../modules/views/data-model.md), shown; only the two rows above fail ([`DEC-71`](../../../decisions/DEC-71-schema-read-from-the-orm.md)) |
