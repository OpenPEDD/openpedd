---
title: How design systems build their foundations
description: MKT-24 · How the large systems build color palettes and data-visualization colors, space and size their controls, set widths, and govern their components' lifecycle. Surveyed 2026-11-30
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# MKT-24 · How design systems build their foundations

Surveyed on 2026-11-30 from each system's docs and repos. **Not opened** (*unverified* where used):
m3.material.io and m2.material.io (they render empty), Material's density scale and field height,
Tailwind's license page, Carbon's support-token values.

## Color palettes

| System | Rule | License | Where it breaks |
|---|---|---|---|
| **Radix Colors** | 12 steps, one job each: 1 app background · 2 subtle background · 3 component background · 4 hover · 5 pressed or selected · 6 border of what is not interactive · 7 border of what is · 8 strong border and focus ring · 9 solid fill · 10 its hover · 11 low-contrast text · 12 high-contrast text. On step 2, step 11 meets APCA Lc 60 and step 12 Lc 90. Step 9 takes white text, except light hues (Sky, Mint, Lime, Yellow, Amber) | MIT | Dark scales are separate, hand-tuned sets, not inversions; contrast holds only "on a reasonable background" |
| **Material 3** (HCT) | Tones 0–100; roles take fixed tones (primary 40 in light, 80 in dark; on-primary 100 / 20; surface 98 / 6; outline 50 / 60). A tone gap of 40 guarantees 3:1, of 50 guarantees 4.5:1; contrast levels raise them | Apache-2.0 | WCAG 2 ratios only; dynamic color can replace the brand's |
| **Tailwind v4** | 26 hues × 11 steps (50–950) in OKLCH; chroma peaks at 600 | MIT (*unverified*) | The same step has a different lightness per hue (blue-500 L 62.3 %, yellow-500 L 79.5 %): a step number predicts no contrast. No roles, no dark scale |
| **Adobe Leonardo** | Each swatch generated from a target contrast against a chosen background | Apache-2.0 | Depends on the background chosen |
| **IBM Carbon** | 10 grades per hue; in dark themes each layer one grade lighter; hover half a step, selected one, active two; focus a 2 px ring at 3:1 | Apache-2.0 (*unverified*) | Contrast read from a step table, not computed |
| **Atlassian** | `color.[property].[role].[emphasis].[state]`; roles neutral, brand, information, success, warning, danger, discovery, accent, inverse, input; emphasis subtlest → bold; a bold warning takes inverse text | — | No numbers for building status colors |
| **APCA** | Lc 90 preferred body text, 75 minimum body, 60 other text, 45 large text and icons, 30 placeholder, 15 dividers | Proprietary, patent pending | Not a standard: WCAG 3's draft (Sept 2026) leaves the algorithm open; a gate on APCA alone carries legal risk |

**Data visualization**: Carbon uses a 14-color categorical sequence in a fixed order, 10-step
sequential palettes (darkest = largest in light themes) and 8-step diverging ones whose middle must
mean something; graphics need 3:1. ColorBrewer (Apache-2.0): sequential varies lightness, qualitative
varies hue at similar lightness. Okabe–Ito's 8 colors are safe for color-vision deficiency. Wilke:
3–5 categories work best, past about 8 label the data directly; about 8 % of men have a deficiency;
rainbow scales mislead because their lightness is not monotonic.

## Space and size

| Rule | Source |
|---|---|
| Space named by use, not by `padding` or `margin`: **inset** (all sides), **squish** (vertical halved: buttons, cells), **stretch** (vertical grown: fields), **stack** (vertical), **inline** (horizontal) | EightShapes, Curtis 2016 |
| Scales: Carbon 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160; Atlassian base 8 with 2, 4, 6, 12, 20 too; Radix 4, 8, 12, 16, 24, 32, 40, 48, 64 | Their docs |
| **Controls share heights**: Radix Themes' button and text field take the same token per size (24, 32, 40, 48); Carbon buttons 24–80 | Radix Themes; Carbon |
| Icons pair with text: 16 px with 14 px text, 20 px with 16 px; centered, not on the baseline | Carbon |
| **Nested radius**: inner = outer − the gap between them, clamped at 0; no CSS keyword yet (CSSWG #7707 open) | Cloud Four 2022 |
| Focus (WCAG 2.4.13, AAA): at least a 2 px perimeter, changing 3:1 between unfocused and focused. Targets (2.5.8, AA): 24 × 24 px or spaced as such | W3C |

## Widths

| Rule | Source |
|---|---|
| Reading line 50–75 characters; WCAG 1.4.8 (AAA) 80 or fewer; Tailwind's prose 65ch | Baymard; W3C; Tailwind |
| Breakpoints follow the content, not device classes; window size classes 600, 840, 1200, 1600 dp | web.dev; Android |
| Page at most 1020 px, main content two-thirds; **inputs sized to the expected answer** (20, 10, 5, 4, 3, 2 characters) | GOV.UK |

## Governance

| System | Lifecycle | Enforced by |
|---|---|---|
| **Carbon** | Preview code behind named flags (`enable-v12-*`); release phases Preview → Prerelease → Active → Maintenance → End of life; semver per package | `@carbon/upgrade` codemods; a token stylelint plugin |
| **Atlassian** | Early Access (0.x) → Beta → General Availability; deprecation: intent ("Caution"), then deprecated with a replacement | ESLint: `no-deprecated-imports` (fixable), `no-deprecated-apis`, `ensure-design-token-usage` |
| **GOV.UK** | Trial → Stable after 6 months without negative feedback; enters only if useful, unique, researched with disabled users, consistent and versatile | Review |
| **Primer** | Experimental → Ready (breaks only in a major, with a migration path) → Deprecated (an alternative; consumers warned) | Changesets |
| **Polaris** | Its React library was deprecated whole in 2025 for Web Components | — |

Changelog entries by kind: Added, Changed, Deprecated, Removed, Fixed, Security (Keep a Changelog).
