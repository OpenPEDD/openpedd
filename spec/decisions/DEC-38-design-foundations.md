---
title: "DEC-38 · A product's design foundations are built by method, declared in its Brand System, and enforced by tools"
description: How a palette, the space and size of controls, widths, a component's lifecycle and research with people enter the method, and what each product decides
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# DEC-38 · A product's design foundations are built by method, declared in its Brand System, and enforced by tools

**Date:** 2026-11-30

| What | The method (the `/design` skill) | The product decides, in its `Brand System` |
|---|---|---|
| **Palette** | Ramps in OKLCH, one per hue and per theme, dark tuned apart; **each step has one job** (backgrounds, component states, borders, solid fill, text), as Radix Colors does; status and data-visualization palettes apart. Contrast is computed from the values, never from a step number; WCAG 2 is the gate, APCA only advice | Its hues, its ramps, the role of each step |
| **Space and size** | Space named by use (inset, squish, stretch, stack, inline); **controls of one size share one height**, taken from the space scale; icons sized to their text; an inner radius is the outer minus the gap; focus a 2 px ring at 3:1 | Its scales, heights, radii, focus |
| **Widths** | A reading line of 50–75 characters; inputs sized to the expected answer; breakpoints from the content | Its widths and breakpoints |
| **A component's life** | `experimental` → `stable` → `deprecated` with its replacement, marked in the piece's docblock; `packages/ui` versioned with semver and a changelog | Which pieces are where |
| **Research with people** | [`ARCH-26`](../foundations/architecture/research.md); an agent prepares and digests, people take part | Which studies a change runs |

**Enforced by tools, not by text**: `token-contrast` checks every pair and every ramp's steps,
`scan-styles` every value outside the scales, `scan-pieces` every use of a deprecated piece.

**Why:** the surveyed systems agree on the method and differ on the values ([`MKT-24`](../foundations/market/design-foundations.md)):
Radix gives each step a job an agent can apply; Tailwind shows that a step number predicts no contrast
(blue-500 and yellow-500 differ by 17 points of lightness); APCA is proprietary and outside WCAG 3's
draft. A lifecycle label nothing enforces is ignored: Atlassian and Carbon pair theirs with lint rules
and codemods. The values are the product's taste ([`DEC-37`](DEC-37-interface-quality.md)); the method and the checks are the
framework's. Research enters because the client is not the person who uses the product, and five
people in rounds find what no heuristic does ([`MKT-25`](../foundations/market/ux-research.md)).
