---
title: The screen map
description: ARCH-30 · What a product's screen map holds — section, screen, module, tabs, permission, where each role lands — the format pedd check reads, and how it is approved
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# ARCH-30 · The screen map

The screen map is **the product as its users will find it**: the sections of its menu, the screens in
each, the module behind each screen, the tabs inside it, the permission that opens it, and where each
role lands when it signs in. It is the *Screens and Navigation* item of [the map of a definition](definition-map.md),
before any PRD, and the modules are cut from it ([`DEC-54`](../../decisions/DEC-54-screen-map-before-prds.md),
[`RULE-54`](../rules/definition.md#rule-54)).

It lives in the product's spec at **`foundations/architecture/screen-map.md`**. A product with no screens
(an API, a CLI) has none, and `pedd check` asks for nothing.

## The format

Two tables, under these headings, in this order of columns. `pedd check` reads them (`screens`).

### `## Screens`

| Column | Holds | Example |
|---|---|---|
| Section | The menu group | Inventory |
| Screen | The name in the menu | Stock |
| Module | A link to the module's `prd.md`, or `—` for a screen with no module of its own (a sign-in) | `stock`, linked to its `prd.md` |
| Tabs | Each tab as the PRD file that holds it, in code, separated by `·`; `prd` for the module's own | `prd` · `receiving` · `transfers` |
| Permission | The permission that opens it, in code, as the permission matrix names it; `—` when every signed-in role may | `stock.view` |

A module with no screen (a job, an integration) gets a row with Screen `—`, so it is listed on purpose.

### `## Landing`

| Column | Holds |
|---|---|
| Role | Each role of `Roles & Permissions` |
| Lands on | The screen it opens first, as named in `Screens` |
| Its day | One line: what it opens, in order, on a normal day ([`RULE-55`](../rules/definition.md#rule-55)) |

### `## Purpose`

One row per screen and role that opens it ([`DEC-66`](../../decisions/DEC-66-six-items.md)).

| Column | Holds |
|---|---|
| Screen | As named in `Screens` |
| Role | A role that opens it |
| Opens it to | What that role comes to do, in its words |
| Reached from | The screen or the action that opens it |

## What `pedd check` crosses

| Check | Fails when |
|---|---|
| Every module has a screen | A module folder with a PRD that is not `deprecated` is in no row |
| Every screen has a module | A row's Module links a file that does not exist |
| Every tab has its PRD | A tab names a file the module's folder does not have |
| Every permission is known | The permission is not in the permission matrix, when the spec has one (a document whose title or path says `permissions`) |
| Every role lands | A `Landing` row names a screen `Screens` does not have, or a role of the matrix has no row |

## How it is approved

The client approves the map on a **clickable prototype** of the shell: the menu, each screen and its
tabs, empty, at the product's widths. Each role is walked through it, its day in order. Once the PRDs
exist, the prototype and the spec are swept against each other before the first PRD is `specified`
([`RULE-57`](../rules/definition.md#rule-57)): a screen with no PRD, or a PRD with no screen, is a finding.
