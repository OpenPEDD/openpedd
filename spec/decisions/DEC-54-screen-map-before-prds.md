---
title: "DEC-54 · The screen map comes before the PRDs: modules are cut from screens, each role's day is walked, and the client clicks the navigation first"
description: Level 7 of a definition draws the screen map — section, screen, module, tabs, permission, where each role lands — and the modules come from it; pedd check crosses the map with the modules; a pre-push hook runs the same checks as CI
owner: Kevin
version: "1.1"
updated: "2026-12-21"
---

# DEC-54 · The screen map comes before the PRDs: modules are cut from screens, each role's day is walked, and the client clicks the navigation first

**Date:** 2026-12-06 · Amended by [`DEC-68`](DEC-68-one-place-per-datum.md): a module is an area of the business, and the screen map checks the cut

A real product reached 13 PRDs `specified` with its modules cut by entity, as level 7 of the
[map of a definition](../foundations/architecture/definition-map.md) said. When its navigation was drawn,
after the PRDs, a third of them had to move: one screen showed three modules, two modules held the same
contact list, two roles had to-do lists nobody had modeled, and reports were spread over four PRDs. The
client saw the shape of the product for the first time once it was too late to be cheap. Pushing to
CI found line-ending and check failures that a run before pushing would have found.

| Decided | Why |
|---|---|
| **Level 7 draws the screen map** before any PRD: section → screen → module → tabs → permission, and where each role lands ([`ARCH-30`](../foundations/architecture/screens.md)) | It is what the client understands and approves; a module cut without it is cut twice |
| **Modules are proposed from screens: one screen, one module; one tab, one PRD** ([`RULE-54`](../foundations/rules/definition.md#rule-54)) | Entities still decide what a module owns; the screen decides where it ends |
| **Each role's day is walked** on the map before it is approved; two roles with to-do lists get a task entity early ([`RULE-55`](../foundations/rules/definition.md#rule-55)) | The gaps a list of processes hides show up when someone opens the app at 7 a.m. |
| **A concept two modules use is a module of its own** ([`RULE-56`](../foundations/rules/definition.md#rule-56)) | Otherwise each keeps its copy, and the two drift |
| **The client clicks the navigation** — a prototype of the shell, its sections, screens and tabs, empty — before any PRD is `specified`; after, spec and prototype are swept against each other ([`RULE-57`](../foundations/rules/definition.md#rule-57)) | A tree they can click is read; a table of modules is approved without being read ([`MKT-38`](../foundations/market/screen-first.md)) |
| **`pedd check` crosses the map with the modules** (`screens`): every module has a screen or says it has none, every screen has a module, a PRD per tab and a permission the matrix knows, every role lands somewhere | The map and the modules are two lists of the same thing; a check keeps them one |
| **`pedd init` installs a pre-push hook** that runs `pedd check` against the base, and a `.gitattributes` that keeps text in LF | The same checks as CI, before the push; a Windows checkout no longer changes every line |
