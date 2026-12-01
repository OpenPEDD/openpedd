---
title: "CHG-045 · Design foundations and research: summary for Kevin"
description: One page — how a palette, the space and size of controls, widths and a component's life are built and checked, and how research with people enters the method
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# CHG-045 · Design foundations and research

Stage: `specify`. Built on CHG-044 (interface quality). Asked: rules for the palette, spacing and
sizing, the design system and UX research, beyond what the design stage already had.

| What | Where |
|---|---|
| How Radix, Material 3, Tailwind v4, Leonardo, Carbon and Atlassian build palettes, and APCA's status; data-visualization palettes; spacing by use, control heights, nested radius, focus; widths; how Carbon, Atlassian, GOV.UK and Primer govern a component's life | [`MKT-24`](../../foundations/market/design-foundations.md) |
| Which research method answers which question, sample sizes and their limits, usability metrics with their norms, repositories, consent, and what AI can and cannot do in research | [`MKT-25`](../../foundations/market/ux-research.md) |
| **The method is the framework's, the values the product's, and tools enforce them**: ramps with a job per step, contrast computed and never assumed from a step number, WCAG 2 as the gate and APCA as advice; space by use, one height per control size; a component's status in its docblock | [`DEC-38`](../../decisions/DEC-38-design-foundations.md) |
| When a change researches with people, the method and size for each question, the study's record with findings anchored to requirements, consent and recordings outside the repository, and what an agent may do | [`ARCH-26`](../../foundations/architecture/research.md) |
| A new flow is tested with people before it is built in full; `/design-research` | [design](../../modules/design/prd.md) |
| How a Brand System is written, part by part, with the tool that checks each; in the template too | [Brand System](../../foundations/brand/README.md) |
| The Brand System's palette, sizes and statuses; research recordings under Privacy; the research study as a record; `scan-pieces` and `token-contrast` in ARCH-25 | [`ENT-02`](../../foundations/domain/foundation.md) · [Artifacts](../../foundations/artifacts.md) · [`ARCH-25`](../../foundations/architecture/screen-checks.md) |

Built with it: the skill `/design-research`; the reference `color.md`; sizing, widths and space by use
in `visual.md`; scales and a component's life in `tokens.md`; `token-contrast --ramps`; statuses and
deprecated uses in `scan-pieces`. Both scripts ran on fixtures: on Tailwind v4's real values, blue
reads as text from step 600 and yellow only from 700. No study has been run with people yet.
