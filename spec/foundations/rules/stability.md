---
title: Stability rules
description: How a screen holds its size and place while it loads, decides its frame before the first paint, and answers a tap at once
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# Stability rules

They apply where the [interface rules](interface.md) do: `design` draws them, `build` wires them,
`verify` reviews them. Surveyed in [`MKT-36`](../market/layout-stability.md); measured frame by frame by
the sweep ([`ARCH-28`](../architecture/stability-checks.md)). They make the `loading` state of
[`RULE-32`](interface.md#rule-32) measurable.

## RULE-48 · While a screen reads, everything already has its size and place [#rule-48]

| Rule | How |
|---|---|
| The screen's parts are named regions: header or island, summary, actions, filters, list, dock, the bottom bar; the product's screen anatomy says what goes in each ([`Brand System`](../brand/README.md)) | `data-pedd-region` on each |
| What loads is drawn by the component that shows it loaded, in its loading mode, at its exact size: a text is a block inside its own line; a summary draws its label, its figure's line and as many chips as will come; a dock its same buttons, disabled until the data arrives; a row is the list's own row with blocks inside | Atlassian: match the size and shape, so the page does not jump |
| When the data arrives, nothing above the list and nothing fixed moves; the list only grows down | — |
| What the data may add (a notice shown only sometimes) has its place held, or goes under the list | — |
| What is still unresolved is declared, with why, and reported as **may move** | `data-pedd-may-move="<why>"` |

**Accepted when**, on the sweep's slow load (every read held): each region above the list, and each
fixed one, keeps its box within 1 px from the screen's first frame to the loaded one; none shows more
than 50 ms after the screen, none shows and goes; the list keeps its top; no frame is blank.

## RULE-49 · The frame is decided before the first paint, and a tap answers at once [#rule-49]

| Rule | Why |
|---|---|
| Which bars a screen shows (the bottom bar, a dock) comes from its route and is rendered by its layout, on the server where there is one; never shown or hidden after paint | An effect after paint shows the wrong frame for one frame; a layout effect blocks paint and does not run on the server (React) |
| Before it is known who signed in, the bottom bar's place is held at its height; the screen's container fills the height left | The bar stays at the foot with no screen yet |
| While the next screen's code or data loads, the current one stays (a transition), or the next one's loading state shows | A boundary with no fallback renders nothing: a blank frame (React 18) |
| A detail opened from its list draws, from its first frame, what the list knows: title, state, chips, its dock | A direct link may guess, and is reported as a possible jump |
| A tap shows it was taken within 100 ms: the tapped tab is marked at once; rows and buttons have a pressed state | 0.1 s feels instant (NN/g) |
| A screen that depends on who signed in reads the session where it renders, so the first frame of a cold load is that person's | Otherwise a known limitation, in the report |

**Accepted when**, for each watched action (a tab, a detail opened from its list, back) in the phone
context, every frame until one second passes still (at most five): nothing shows in one place and then
another, nothing shows and goes, no frame is blank.
