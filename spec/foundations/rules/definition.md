---
title: Definition rules
description: In what order a product is defined — its foundations for the whole road first, its screen map and modules from it, then each PRD when its module is next
owner: Kevin
version: "1.3"
updated: "2026-12-21"
---

These rules say **when** each part of a spec is written. How each part is written is in
[writing.md](writing.md); how each stage works, in [cycle.md](cycle.md).

## RULE-30 · The foundations are laid for where the product is going; the PRDs come one at a time [#rule-30]

Before the first PRD, the foundations are drawn for **the product the client wants to end up with**, not
only its first version: the later modules are listed with the first, and the domain, the roles and the
architecture hold them without changing ([map](../../modules/map/prd.md#business-mode)). Then each PRD is
written **when its module is next to be defined**, never all at once. A PRD that needs to change a
foundation does not change it: it raises a `Q`, and the change goes through a `DEC`
([`RULE-08`](writing.md#rule-08)). **A foundation that each new PRD bends is rebuilt under running code;
one drawn for the whole road lets every PRD be written late, when its answers exist.**

## RULE-54 · A module is an area of the business; the screen map checks the cut before any PRD [#rule-54]

A module is **the use cases that work on the same entities**, each entity owned by one module, so that a
usual change touches one ([Modules](../architecture/items/modules.md), [`DEC-69`](../../decisions/DEC-69-one-place-per-datum.md)).
Before any PRD, *Screens and Navigation* draws the [screen map](../architecture/screens.md): section, screen,
module, tabs, permission, and where each role lands. **Each screen names one module, the owner of what it is
for**; it may show what other modules own. Each tab of a screen is one PRD of its module. A module with no
screen (a job, an integration) is a row of its own. **When the walk leaves a module on no screen, or a screen
with no module, the cut is reviewed before the PRDs are written.**

## RULE-55 · Each role's day is walked through the map before it is approved [#rule-55]

For each role, the map says where it lands and what it opens, in order, on a normal day, and the client
confirms it. A step with nowhere to happen is a missing screen; a screen nobody opens is a question. **When
two roles or more keep to-do lists, a task entity is modeled now**, with who it is for and what closes
it, instead of a list per module. **The gaps a list of processes hides show up when a role opens the
app in the morning.**

## RULE-56 · A concept two modules use is a module of its own [#rule-56]

When two modules list, create or edit the same thing (contacts, products, settings), it moves to its own
module and screen, and the others link to it. What it *is* is still one entity in the domain
([`RULE-01`](writing.md#rule-01)). **Two copies of one list drift apart, and the client finds out in production.**

## RULE-57 · The client clicks the navigation before any PRD is `specified` [#rule-57]

The map is approved on a clickable prototype of the shell: the menu, each screen with its tabs, empty,
at the product's widths, with each role. Once the PRDs exist, prototype and spec are swept against
each other: every screen with its module, every module with its screen, every tab with its PRD
([`ARCH-30`](../architecture/screens.md)); `pedd check` does the spec's half (`screens`). **A table of
modules is approved without being read; a menu that can be clicked is read.**
