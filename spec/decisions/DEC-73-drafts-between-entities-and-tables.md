---
title: "DEC-73 · A command drafts the tables from the entities, and the entities from the tables"
description: What pedd draft writes in each direction, what it leaves to a person, and how a table says it keeps several entities
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-73 · A command drafts the tables from the entities, and the entities from the tables

**Date:** 2026-12-22 · Follows [`DEC-68`](DEC-68-domain-and-architecture-items.md) (each entity becomes a table, and the other way in a product that exists) · Completes [`DEC-71`](DEC-71-schema-read-from-the-orm.md) and [`DEC-72`](DEC-72-prisma-read-from-contract-or-schema.md) · Read by [the data model's view](../modules/views/data-model.md#the-drafts)

| Decided | Why |
|---|---|
| **One command, `pedd draft tables` and `pedd draft entities`**, not a step of the agent's | What can be read is not guessed: the same spec gives the same draft, at no cost of a model, and the comparison then agrees with it |
| **The tables are printed, never written in the code** | The schema is the product's code, and a person reviews each type and who sees each row |
| **The entities may be written, with `--write`**, each in a new file; one that is there is never touched | They are the spec's, and the change's pull request shows them |
| **What the draft cannot know it says**: *To confirm* beside a type the spec's words do not give, *To write* in place of what a field means | A blank that looks finished is not reviewed |
| **Every drafted table has its protection on and no policy**: nobody reads it until somebody says who may | Forgetting it leaves it closed, not open |
| **A comment may name several entities**, `'ENT-05, ENT-13'`; one that names an entity nobody wrote stays loose | A product may keep two kinds of record in one table. A field is looked for in all of its tables |
| Only what lacks its other side is drafted: an entity with a table, a join and a `system` table are left alone | It serves a product half built, not only an empty one |

**Discarded:** writing the schema's file, which overwrites a person's work; asking a model for the draft, which gives
another one each time; guessing which tables only the system needs from their name: it is said in one line, and a
wrong guess hides an entity.
