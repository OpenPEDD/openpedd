---
title: Screens before requirements
description: MKT-38 · How OOUX, story mapping, Shape Up breadboards, information architecture and tree testing put the screens or the objects before the requirements, and what each catches. Surveyed 2026-12-06
owner: Kevin
version: "1.1"
updated: "2026-12-17"
---

# MKT-38 · Screens before requirements

Surveyed on 2026-12-06, from what each method publishes about itself; the pages were not reopened for
this note, so every source is **(unverified)**. Read for [`DEC-54`](../../decisions/DEC-54-screen-map-before-prds.md):
a product whose modules were cut by entity had a third of its PRDs moved once its navigation was drawn.

| Method | What comes first | What it catches | Source |
|---|---|---|---|
| **OOUX, ORCA** (Sophia Prater) | The objects users talk about, their relationships, calls to action and attributes, before any screen or flow | **A thing two features use is one object**, with one home; nav comes from the objects | ooux.com **(unverified)** |
| **User story mapping** (Jeff Patton) | The user's journey left to right, the stories under each step; releases are slices across it | A step with no story; a role's day with a gap in it | jpattonassociates.com **(unverified)** |
| **Shape Up breadboarding** (Basecamp) | Places (screens), affordances and connection lines, with no visual design | Where each thing happens, before anyone writes how; cheap to redraw | basecamp.com/shapeup **(unverified)** |
| **Information architecture**: card sorting, sitemaps | How users group things, then the menu tree | Groups that make sense to the builder and not the user | nngroup.com **(unverified)** |
| **Tree testing** | The menu tree alone, clicked with tasks, no design | Whether people find things where the tree puts them | nngroup.com, optimalworkshop.com **(unverified)**; OpenPEDD already runs it in `design` ([`ARCH-26`](../architecture/research.md)) |
| **Domain-driven design**, bounded contexts | The model and its language, cut by consistency | What a module owns; **not** where the user finds it | Evans, *Domain-Driven Design* |

## What OpenPEDD takes

| Taken | From | Where |
|---|---|---|
| The screen map before the PRDs, modules cut from it | Breadboarding, IA | [`ARCH-30`](../architecture/screens.md), [`RULE-54`](../rules/definition.md#rule-54) |
| Each role's day walked through the map | Story mapping | [`RULE-55`](../rules/definition.md#rule-55) |
| A concept two modules use gets its own home | OOUX | [`RULE-56`](../rules/definition.md#rule-56) |
| The client clicks the shell before approving | Tree testing, breadboarding | [`RULE-57`](../rules/definition.md#rule-57) |
| Entities still decide what a module owns | DDD | *Modules* in [`ARCH-24`](../architecture/definition-map.md) |
