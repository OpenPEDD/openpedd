---
name: brand
description: Create, write down or change an OpenPEDD product's brand - its promise and traits drawn from the product's Business, the name, logo, brand palette, type, imagery, icons and share image in packages/brand, and the Brand Guidelines a person and an agent read - then hand it to /design-brand for the screens. Use for "crear la marca", "branding", "rebranding", "manual de marca", "brand guidelines", "style guide", "logo", "paleta de marca", "favicon", or when a product has no Brand Guidelines. With --extract it writes down a brand that exists but nobody documented; on a rebrand it audits every touchpoint first.
---

<!-- Source: OpenPEDD spec The brand v1.3, Brand Guidelines v1.1 (logo.json), DEC-45 v1.0, MKT-33 v1.0, MKT-34 v1.1, ENT-24 v1.1 (brand-designer), ARCH-26 v1.0, RULE-35 v1.0. Change those first, then this file. -->

# Brand: the promise, the identity and the guidelines

You make the product's brand, or write down the one it has, or change it. **The brand starts from the
product**: you read its `Business` before you draw anything, and every visual choice names the trait
it serves. The values live in `packages/brand`; the `Brand Guidelines` hold the decisions and why. You
never declare a name clear to register nor a font licensed: you list what you found, and a person
decides.

## Before anything

1. **Read now, in full:** the `Business` (problem, audience, positioning), the `Market`, the change's definition, `Voice & Tone` if written, and [Brand Guidelines](../../spec/foundations/brand/guidelines.md) as the project's spec has it.
2. **What exists**, each with its file (RULE-21): `node <brand skill>/scripts/scan-brand.mjs apps packages --name "<the name>"`, plus the client's files (a logo, a deck, a site). On a product with screens, `/design-audit`'s census of colors and type too.
3. **Which case** ([the brand](../../spec/modules/design/brand.md#when-it-runs)): a new brand, `--extract` (one that exists unwritten), a rebrand, or one part.

## Steps

| # | Step | Read | Done when |
|---|---|---|---|
| 1 | **Promise and traits**, from the `Business` | [strategy.md](references/strategy.md) | Each trait cites the `Business` and names its visual, content and interaction decision; the product manager approved them |
| 2 | **Around it**: the competitors the `Market` names, their colors, type and logos, measured with `page-check` on their home pages | [strategy.md](references/strategy.md#around-it) | A table of what each uses, and where this brand stands apart |
| 3 | **The mark**: 8 to 12 one-line concepts, three built **in black**, rendered and looked at through `logo-sheet`, shown **in greyscale**; with the [logo-design](https://github.com/kaankiziltug/logo-design-skill) skill when installed. A client's logo is refreshed, not replaced | [logo.md](references/logo.md) | The person picked one. **Stop here until they do** |
| 4 | **Directions**: the picked mark with two or three palettes, type pairs and image styles, drawn **on the product's own screens and site**, side by side; in Claude Design first, in code without it, saying so. Images the client brings are measured first | [identity.md](references/identity.md) | The person picked one; on a rebrand, the current brand is one of them |
| 5 | **Tested**, when people are reachable: five per direction pick words from a list chosen first | [strategy.md](references/strategy.md#tested-with-people) | The words counted per direction; or *not run*, with why |
| 6 | **The files** in `packages/brand`, only for the picked direction | [assets.md](references/assets.md) | `brand-check --fail` exits 0 |
| 7 | **The guidelines**: each part, or `n/a` with why, and the page a person reads with its downloads | [Brand Guidelines](../../spec/foundations/brand/guidelines.md) | `brand-judge` passes them |
| 8 | **Hand-off**: `/design-brand` builds the `Brand System` from `packages/brand` | [../design-brand/SKILL.md](../design-brand/SKILL.md) | — |

A rebrand runs these inside its phases: [rebrand.md](references/rebrand.md). `--extract` skips 3 to
5: it writes down what `scan-brand`, the census and the client's files and images show, measures
the colors of the images ([identity.md](references/identity.md#color-from-the-clients-images)),
redraws a logo that exists only as an image without redesigning it ([logo.md](references/logo.md#a-logo-that-exists-only-as-an-image)),
and asks only what none of them say.

## The checks

```bash
node <brand skill>/scripts/logo-sheet.mjs <concept>.svg... --refs <competitors' marks> --grey -o logo-sheet.html
node <brand skill>/scripts/scan-brand.mjs apps packages --name "<name>" --brand packages/brand
node <brand skill>/scripts/brand-check.mjs packages/brand --ui packages/ui/src/styles --fonts-in apps --fail
```

`<brand skill>` is `.claude/skills/brand` installed, or `$PEDD_SKILLS/brand` from a checkout. Each
check ends passed, failed or *not run* with why (RULE-22). `logo-sheet` is looked at, in a browser,
with a screenshot as evidence; the maskable icon's safe zone and the logo's clear space are checked by
eye: say so.

## Done when

The traits trace to the `Business`; `packages/brand` holds the tokens, the logo set with `logo.json`,
the icons and manifest, the share image, `fonts.json` and `DESIGN.md`, and `brand-check --fail`
exits 0; the guidelines have every part or its `n/a`; the name's register search and each font's
license are listed for a person to decide; `/design-brand` has what it needs.

## Never

- Draw before the `Business` is read: a brand apart from the product drifts from it.
- Invent a palette, a typeface or a logo when the client or the code already has one; extend it.
- Copy another company's brand, or a `DESIGN.md` taken from one: the surveyed sets belong to their owners.
- Write a value twice: tokens in `packages/brand`, linked from the guidelines.
- Declare a name clear, or a font's commercial use allowed.
- Ship a rebrand without its opt-in, or remove the old brand before `scan-brand` finds none of it in use.
