---
title: "CHG-064 · The group scope: definition"
description: The request — a role reaches its group's rows apart from its own, a row is of a person and a group at once, and a cell the matrix does not know is said, never read as a no
owner: Kevin
version: "0.1"
updated: "2026-12-16"
status: draft
---

# CHG-064 · The group scope

**Scope:** *own* meant both a person's rows and their group's, so *a seller edits their orders, the manager
the whole team's* could not be written ([`ENT-02`](../../foundations/domain/foundation.md#owners-and-roles)).
**Track:** `full`: it changes `ENT-02`, the `security` and `prd` views (`FR-VEW-39`, `FR-VEW-40`) and the reader.

## What was asked

Ignacio, 2026-12-16: whether anything about roles and permissions was still missing in the framework; then,
to add the group scope Kevin had proposed, the two owners of a row and the warning on unknown values.

## Items

| Item | State | Client's words |
|---|---|---|
| A fourth scope, `group`: the rows of a group in which the person holds that role. `own` is only the person's ([`MKT-41`](../../foundations/market/access-scopes.md)) | done | "vamos con si tonce" |
| A table's `Owner` may name a person and a group at once | done | "vamos con si tonce" |
| A cell that is none of `yes`, `group`, `own` and `no` is loose, in a PRD's matrix too; so is one that reaches rows nobody is said to own | done | "vamos con si tonce" |
| The `security` view and `pedd check` read them, `@openpedd/reader` 0.20.0 | done | "vamos con si tonce" |

## Decisions

| Decision | Instead of |
|---|---|
| `group` is one word in every product; which group is the role's *held in* | The group's own name in the cell (`area`, `team`): each product would have its values |
| `yes` is every row, also for a role held in a group | `yes` meaning the group's when the role is held in one: the same word, two reaches |
| The cell says how far; the owner stays on the table | A scope per table inside the cell |
| An unknown value is loose | Reading it as a `no`, in silence |

## Summary

To be written when the items close.
