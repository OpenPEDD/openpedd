---
title: "CHG-063 · Owners and roles: definition"
description: The request — whose each table's rows are, where a role counts and what an action acts on, one concept each and all optional; what several roles and own mean, once
owner: Kevin
version: "0.2"
updated: "2026-12-14"
status: draft
---

# CHG-063 · Owners and roles

**Scope:** `Roles & Permissions` says who may do what, and *own* in a cell, without saying whose a row is;
`Security Policy` says what protects each table, not whose its rows are. One concept, the **owner**, and one
detail of a role, **where it is held**, and one of an action, **what it acts on**, all optional, with what several roles and *own* mean defined once
([`ENT-02`](../../foundations/domain/foundation.md#owners-and-roles)).
**Track:** `full`: it changes `ENT-02`, the `security` view (`FR-VEW-39`) and the reader.

## What was asked

Ignacio, 2026-12-14: where a spec answers whether there are organizations, whether one sees another's
data, whether roles are the same everywhere, whether a person holds several, what *own* means and whether
access changes are recorded; then, to standardize the concept and not be so specific, and to keep it
optional; then, that roles, permissions and resources be read together, a role through its permissions to
the data they act on.

## Items

| Item | State | Client's words |
|---|---|---|
| Whose each table's rows are: its **owner**, `person`, a group or `shared`; a group is any entity people belong to, never named by the framework | done | "hay q estandarizar el concepto. no ser taaan especifico" |
| Where a role counts: **held in** `everywhere` or a group, in an optional `Roles` table | done | "hay q estandarizar el concepto. no ser taaan especifico" |
| Several roles permit what any of them does; *own* is the rows the person or a group where they hold the role owns; a group's rows only through a role held in it | done | "hay q estandarizar el concepto. no ser taaan especifico" |
| Both optional: a spec with neither reads as before; one written in part is loose | done | "ademas esto deberia ser opcional" |
| A record of access changes is a `SEC-nn`, asked by the security lens | done | "respoinde las preguntas vos segun tus recomendaciones" |
| What an action acts on: an optional `Acts on` column of `Permissions`, the tables it reads or changes or `—`, so a role reaches its data through its actions | done | "tenemos que tener en cuenta roles, permisos, y recursos tambien" |
| The `security` view and `pedd check` read them (`FR-VEW-39`), `@openpedd/reader` 0.19.0 | done | "mandale nomas" |

## Decisions

| Decision | Instead of |
|---|---|
| The owner is written on the table, not on the action: two roles whose *own* differ need no column more | *Own* per action |
| *Protected by* and the owner stay apart: who reaches a table, and whose its rows are | A `server` owner |
| A guest needs nothing new: what they reach is `shared`, or theirs as a `person` | A third kind of tenancy |
| Roles each group makes for itself are out: `Permissions` names its roles | A list of roles per group |
| A resource is a table of `Tables`: what an action acts on is named there, never a new list of resources | A `Resources` table |
| `Acts on` is a column of `Permissions`, beside the roles, not a table of its own: an action is written once | An `Actions` table |

## Summary

To be written when the items close.
