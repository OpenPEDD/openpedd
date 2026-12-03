---
title: "CHG-059 · Holding still and holding to the design: definition"
description: The request — a screen that does not jump while it loads or navigates, and an approved style built on every screen and proven against its design, with checks that fail when either breaks
owner: Kevin
version: "0.1"
updated: "2026-12-03"
status: draft
prds: [modules/design/prd.md]
---

# CHG-059 · Holding still and holding to the design

**Scope:** loading and navigating without jumps, an approved style on every screen, the comparison
with its design, and building it with agents in parallel. **Track:** `full`. Chained on CHG-058.

## What was asked

Ignacio, 2026-12-03, after taking a real app (Next.js and shadcn, a screen per role, phone first) from
an approved design to code: the style was applied to 2 screens of 30, and approximated; 45 of 65 routes
moved when the data arrived, bars showed after paint, a tab showed a blank frame. That OpenPEDD
prevent both on its own, with rules, steps in design and build, and checks that fail.

## Items

| Item | State | Client's words |
|---|---|---|
| Loading without jumps, comparing with a design, agents in parallel, surveyed ([`MKT-36`](../../foundations/market/layout-stability.md)) | done | "sin duplicar nada que ya exista" |
| While a screen reads, everything has its size and place; the list only grows down ([`RULE-48`](../../foundations/rules/stability.md#rule-48)) | done | "al llegar, no se mueve nada de lo que está arriba de la lista" |
| The frame before the first paint; a tap answers at once ([`RULE-49`](../../foundations/rules/stability.md#rule-49)) | done | "la app saltaba al cargar y al navegar en el celular" |
| An approved style holds on every screen, proven against its design ([`RULE-50`](../../foundations/rules/fidelity.md#rule-50)) | done | "un estilo aprobado vale para todo el producto" |
| The sweep frame by frame: slow load, watched actions, against the design, the design's data ([`ARCH-28`](../../foundations/architecture/stability-checks.md)) | done | "que el barrido falle si una pantalla salta" |
| The screen anatomy as a part of the `Brand System` | done | "anatomía de la pantalla" |
| Drawing the style from real content, the rollout list, building it by area with agents ([the style](../../modules/design/style.md)) | done | "que quede como patrón" |
| Whether Claude Design draws boards from a data file (`Q-28`) | open | — |

## Summary

The sweep records every region on every frame of a slow load and of each watched tap, and fails what
moved, came late, showed and went, or blanked; it compares each screen with its design's board, region
by region. A style is drawn from the screens' real content, listed route by route, built shared part
first and then by area, and reported with what differs and what may still move.
