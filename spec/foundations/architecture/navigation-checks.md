---
title: Measuring drawers and navigation
description: ARCH-29 · How the sweep opens each drawer from its screen and its address, checks Back, saving, asking and permissions, follows the pages a drawer replaced, and measures how each navigation moves
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# ARCH-29 · Measuring drawers and navigation

The [sweep](screen-checks.md#the-sweep) measures what the [navigation rules](../rules/navigation.md)
require, with the frames of [`ARCH-28`](stability-checks.md#every-frame-region-by-region).

## A drawer

A screen of the plan lists its drawers: `{ name, param, value, open, selector, fill, save, deniedRole }`.
Each is measured at the plan's `drawerWidths` (390 with a finger, 1280), each check in a fresh session:

| Check | Passes when |
|---|---|
| From its screen | The `open` steps show it, and the address holds `param=value`; axe on the drawer at 0 |
| From its address | The screen's address with `param=value` opens it |
| Back closes it | Back hides it, its key leaves the address, and the screen stays |
| Saved, not reopened | After `fill` and `save` it is closed; Back does not open it again |
| It asks | After `fill`, Escape shows a `[role=alertdialog]`, and the drawer stays |
| No permission | `deniedRole`, at the address, does not see it, and the key leaves the address |

A check whose steps the plan lacks is *not run*, and says which. The checklist's **Drawers** column
names each drawer with what failed, at which width.

## A page a drawer replaced

The plan's `redirects: [{ from, to }]`: `from`, with one parameter of its own added, must answer a
redirect (3xx) to `to`'s path and parameters, keeping the one added. Listed under the checklist.

## How a navigation moves

The frames keep each region's layout box and where a transform puts it. The screen that enters is
`[data-pedd-screen]` (the wrapper the transition animates), or `main`'s first block.

| In the plan | Passes when |
|---|---|
| An action with `"enters": "right" \| "left" \| "up" \| "still"` | Run with motion, the screen enters from that side; run under reduced motion, it moves nothing (a fade) |
| An action with `"marks": <selector>` | The tab is marked current (`aria-current`, `aria-selected`, `data-active`) no later than the address changes |
| The slow load | Nothing is moved by a transform: a first load does not move |

Each screen's plan has a watched action for opening a detail (`right`), Back (`left`) and each
destination of the bottom bar (`up`, with `marks`), as [`ARCH-28`](stability-checks.md#when-it-runs) lists.

## Not measured

| What | Why |
|---|---|
| The screen behind a phone's drawer, scaled and dimmed | Seen in the screenshots, by a person |
| A drawer closed by swiping or by the phone's back | The swipe is [`ARCH-31`](touch-checks.md)'s, with a `swipe` step; the phone's back is not emulated |
| Durations and easings | [`scan-styles`](../../../skills/design/scripts/scan-styles.mjs) reads them from the code |
