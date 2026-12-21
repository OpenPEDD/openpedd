---
title: "DEC-69 · Each datum lives in the item that decides it: permissions in their matrix, a module is an area of the business, a format is the Design System's, and what is written twice warns"
description: Where permissions, a transition's trigger, a module, a glossary line and a display format live, and the check that warns of what is written twice
owner: Kevin
version: "1.0"
updated: "2026-12-21"
---

# DEC-69 · Each datum lives in the item that decides it

**Date:** 2026-12-21 · Amends [`DEC-54`](DEC-54-screen-map-before-prds.md): what a module is · `@openpedd/reader` 0.25.0 · `@openpedd/cli` 0.29.0 · Research: [`MKT-45`](../foundations/market/one-place-per-datum.md)

| Decided | Why |
|---|---|
| **Who may do what is written only in the matrix of [Permissions](../foundations/architecture/items/permissions.md).** A PRD names its actions under `## Actions`, with no roles; the `prd` view draws who may do each from the matrix | The same answer in two tables drifts. Dataverse, Cerbos and Cedar define the actions once and who may do them apart |
| **A transition says what fires it, not who: `When` starts with its trigger, an action of the matrix or an event, then its guard, `trigger [condition]`. `By` goes** ([how an entity is written](../foundations/domain/index.md#how-an-entity-is-written)) | UML and XState put no actor on a transition: who may send the action is the matrix's. Half the triggers are no person's action (a round that ends, a deadline that passes): a trigger names both |
| **A module is an area of the business**: the use cases on the same entities, each entity owned by one module ([`RULE-54`](../foundations/rules/definition.md#rule-54), [Modules](../foundations/architecture/items/modules.md)). Each screen of the screen map names its one module, the owner of what it is for; it may show what others own | The Modules page ([`DEC-66`](DEC-66-six-items.md)) already cut modules by entity and by change, and RULE-54 still cut them by screen: two answers to one question. No surveyed source maps module to screen |
| **The screen walk stays before the PRDs, as a check of the cut**: every module on some screen, every screen with its module | What DEC-54 found on a real product, PRDs lost when navigation is drawn late, still holds |
| **A glossary term with its own page keeps one line of 20 words at most, and the link** ([Glossary](../foundations/architecture/items/glossary.md#the-form)) | An empty line leaves the glossary useless to look up; a long one is a second definition |
| **A display format is written in the [Design System](../foundations/architecture/items/design-system.md#the-form), as [`DEC-66`](DEC-66-six-items.md) set its elements: per language of the [Goal](../foundations/architecture/items/goal.md), only what differs from the locale's CLDR data. Never a rule**; the code formats through `Intl` | No source treats a format as a business rule: it is locale data, or a guideline per region. The rule is *which* amount is shown; how it reads is the Design System's |
| **`pedd check` warns, never fails, of what is written twice, by where it sits** (`repeated`): a PRD with a permission matrix, a transition with `By`, a glossary line over 20 words next to its `Defined in` | A project written before still reads. Checks on position are quiet; checks on wording are noisy on prose |

| Option | Discarded, and why |
|---|---|
| Keeping the PRD's matrix as a copy checked against the main one | Two places to edit for one change, and a check that only says they drifted |
| An `Action` column on each transition, apart from `When` | It repeats the trigger `When` already starts with, and has no place for an event: on Escoba 15, 19 of 20 transitions already named their action in `When`, and half were fired by the system |
| Formats in General Requirements, next to the languages, as most of [`MKT-45`](../foundations/market/one-place-per-datum.md#formats) suggests | DEC-66 already put them in the Design System, and a format is what a piece shows; the languages stay in General Requirements and the Design System reads them |
| A warning on a rule that reads like a format | No field to key on: it would guess from the wording, and warn on rules that only name an amount |
| Comparing similar text across the spec | Noisy on prose; the tools that do it need baselines and thresholds |
| Many modules per row of the screen map | A screen's purpose has one owner; what it shows of others is read through them |
