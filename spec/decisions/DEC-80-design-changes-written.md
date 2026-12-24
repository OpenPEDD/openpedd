---
title: "DEC-80 · What the design changes is written in the same round, states in their entity"
description: Each round of design writes its requirements and its states where they live, and product copy is neutral and professional unless the brand says otherwise
owner: Kevin
version: "1.0"
updated: "2026-12-24"
---

# DEC-80 · What the design changes is written in the same round, states in their entity

**Date:** 2026-12-24 · Completes [`DEC-48`](DEC-48-lean-cycle.md) and [`DEC-69`](DEC-69-one-place-per-datum.md) · Decided by Kevin

The mockup is where a person sees the product and changes their mind. Those changes stayed in the screens: the PRD was edited at the end
of [`design`](../modules/design/prd.md), from memory, and a state agreed on a screen was in no state diagram.

| Decided | Why |
|---|---|
| **Each round of the mockup leaves its edits to the spec in the same commit**: the `FR` or `NFR` it adds, changes or withdraws, with its criterion | At the end nobody remembers what was agreed, or why |
| **One line per change in the development's definition**, under `## What the design changed`: what changed, and the requirement or entity it went to. A change of looks alone says *looks only* | The person sees nothing was lost, and `build` reads one list |
| **A state agreed, renamed or taken out, in any stage, is written that moment in its entity's `States` and `Transitions`**, with the action on the screen that fires it | The state diagrams are drawn from there: what is not there is not drawn |
| **What the person sees of a state is agreed with it**: its name in the `Glossary`, and what can be done while in it | A state with no action leaves someone stuck |
| **Copy inside a product is neutral and professional by default**; `Voice & Tone` may choose another tone, in writing | A tone nobody chose comes out of whoever wrote the screen |
| **`design-judge` compares** the screens with the PRD and the entities, and a difference fails | A rule nobody checks is forgotten |

| Option | Discarded, and why |
|---|---|
| Write it all once the mockup is approved | It is what was done, and it lost changes |
| A log of changes apart from the definition | One more file, and the PRD would still be behind |
| The states drawn by hand in the PRD | Written twice, they drift (`DEC-46`) |
