---
title: Fidelity rules
description: How an approved style reaches every screen it applies to, and how the built screens are proven to match its design
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# Fidelity rules

They apply to `design` and `build` whenever a style was approved in a design canvas. Surveyed in
[`MKT-36`](../market/layout-stability.md); how a style reaches the whole product is
[the style](../../modules/design/style.md), and how it is compared, [`ARCH-28`](../architecture/stability-checks.md#against-the-design).

## RULE-50 · An approved style holds on every screen it applies to, proven against its design [#rule-50]

| Rule | Why |
|---|---|
| An approved style applies to the whole product, not to the screens it was drawn on | Two screens restyled out of thirty is two products |
| Before code, **every route** is listed with how it takes the style, region by region: which figure goes in the summary, which actions, which filters, which rows. A screen that does not fit says so, with why | A screen skipped in silence is found by the client |
| The design is drawn from each screen's **real content**, one template per format (phone, desktop), each region named as the code names it | Placeholder text hides the long name, the empty filter, the third action (NN/g) |
| Each pattern is drawn loading beside loaded; a design that fixes a problem shows the screen before beside after | The loading state is designed, not improvised ([`RULE-48`](stability.md#rule-48)) |
| The built screen is compared with its design, screen by screen, at 390 and 1280 px, light and dark: the same regions, in the same order, edge to edge where the design is, placed and sized within 8 px. **Nothing is called faithful without it** | A structural comparison: pixels differ on every real value; no tool compares a build with a design by number (`MKT-36`) |
| The report lists what still differs, and why | A difference nobody named is a defect |
| What the agent decided while adapting (a figure the design did not have, an access added so a function is not lost, a button turned into a tap on the row) is an `assumption` delta, to confirm | [`RULE-13`](cycle.md#rule-13) |
