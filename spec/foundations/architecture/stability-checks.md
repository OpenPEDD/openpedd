---
title: Measuring stability and fidelity
description: ARCH-28 · How the sweep records every frame of a load and a navigation, region by region, judges what moved, and compares the built screens with their design
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# ARCH-28 · Measuring stability and fidelity

The [sweep](screen-checks.md#the-sweep) measures what the [stability rules](../rules/stability.md) and
the [fidelity rule](../rules/fidelity.md) require. Surveyed in [`MKT-36`](../market/layout-stability.md).

## Every frame, region by region

| Part | How | Why |
|---|---|---|
| The recorder | A script in every page from the document's start keeps, on each animation frame, each region's box, whether it is fixed, the URL, and whether the screen is blank | CLS drops every shift within 500 ms of a tap, and lab tools see only the load: navigation goes unmeasured |
| The regions | `data-pedd-region`; without any, the landmarks (header, nav, footer, search, toolbar, tablist), `main`'s first four blocks and its first list | Named regions match across the loading and the loaded screen, and across the app and its design |
| The judgement | From the first frame of the screen the action lands on: what is above the list or fixed must keep its box within 1 px, show within 50 ms of the screen, and not show and go; the list keeps its top and may grow; what is under the list may move; a blank frame after something showed fails; `data-pedd-may-move` is reported, not failed | [`RULE-48`](../rules/stability.md#rule-48), [`RULE-49`](../rules/stability.md#rule-49) |

## When it runs

| Pass | What | It shows |
|---|---|---|
| The slow load | Each screen at each width, every read held by `pedd-delay` (the plan's `delay`, 1500 ms) | The loading screen at the plan's `loadingAt` (450 ms) beside the loaded one |
| A watched action | An action of the plan with `"watch": true`: from its first step until one second passes still, at most five (CLS's session window); with a touch step, in the phone context, with motion and reduced ([`ARCH-27`](touch-checks.md)) | What moved, late, shown and gone, blank, per action |
| Against the design | A screen with `reference`: its board, an HTML page with the same region names, opened at the plan's `fidelityWidths` (390, 1280) in each theme | The app beside the board, and the differences |

Each screen's plan has a watched action for each tab of its navigation, each detail opened from its
list, and Back. The checklist's **Holds still** column counts the loads and actions that held, and
lists what may move; **Against the design** lists, per width and theme, the regions missing or extra,
another order, and each region apart.

## Against the design

The comparison is **structural**: per region, edge to edge in one and not the other, fixed in one only,
`x` or width apart more than 8 px, height apart more than 8 px and a quarter. Pixels are not compared:
real values, fonts and anti-aliasing differ on every screen, and no visual-diff tool compares a build
with a design (`MKT-36`). Once the first build is approved, the sweep's `--baseline` compares the next
ones with it, pixel by pixel.

## The design's data

`sweep --content <file>` writes what each screen shows in its loaded state, region by region: its
lines, its actions, its list's first rows and their count. The design's templates draw each screen's
board from it ([`RULE-50`](../rules/fidelity.md#rule-50)).

## Not measured

| What | Why |
|---|---|
| A cold load with a real session | The sweep signs in first; the first frame a stranger's browser shows is checked by hand, or reported *not run* |
| A real network and a real phone | Reads are held by the contract, the phone is emulated |
| Whether a tap feels instant | The pressed state is seen in the screenshots, not timed |
