---
title: A brand an agent can read, and the tools that build it
description: MKT-34 · Agent skills and formats for brand (Anthropic's skills, Google's DESIGN.md, Impeccable, Lovable, v0, Figma and Canva), brand platforms (Brandfetch, Frontify), color from a brand color (Radix, Material, Leonardo), type and its licenses, and the assets a brand ships and how each is checked; making a logo (logo-design). Surveyed 2026-12-02
owner: Kevin
version: "1.1"
updated: "2026-12-02"
---

# MKT-34 · A brand an agent can read, and the tools that build it

Surveyed on 2026-12-02 from each repo, spec or doc. Not read in full: Bolt, Bynder, Brandfolder,
zeroheight.

## What an agent reads to stay on brand

| Source | What it holds |
|---|---|
| [Anthropic `brand-guidelines`](https://github.com/anthropics/skills/tree/main/skills/brand-guidelines) · [`theme-factory`](https://github.com/anthropics/skills/tree/main/skills/theme-factory) | The brand as prose: four colors and three accents in hex, two families with fallbacks; themes as a palette with roles, the person picks one from a rendered sheet. No tokens, no logo, no voice |
| [Google `DESIGN.md`](https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md) · [its CLI](https://github.com/google-labs-code/design.md) | YAML tokens are the values, prose the intent: overview, colors, type, layout, elevation, shapes, motion, voice, components, do's and don'ts. Linted, with contrast; exported to DTCG and Tailwind. **No logo or asset section** |
| [Impeccable](https://github.com/pbakaus/impeccable) · [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | `PRODUCT.md` (users, brand, tone, anti-references) beside `DESIGN.md`; 62 deterministic checks for AI tells; 134 `DESIGN.md` files taken from brand sites |
| [Lovable](https://docs.lovable.dev/features/design-systems) · [v0](https://v0.app/docs/design-systems) | One JSON as the source (tokens, catalog, stack), prose generated from it; each generation scanned for raw colors and off-scale values, and retried |
| [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts) · [Canva MCP](https://www.canva.dev/docs/apps/mcp/tools/list-brand-kits/) | Variables, libraries and assets read from Figma, and written back; Canva lists brand kits, with no values |
| [Brandfetch](https://docs.brandfetch.com/brand-api/overview) | Per domain: logos by type (logo, symbol, icon) and theme, colors by role (brand, accent, dark, light), fonts by role and origin, and a written brand context |
| [Frontify](https://www.frontify.com/en/blog/the-future-of-brand-governance-is-machine-readable) | A machine-readable brand: tokens, tone rules, terminology, tagged assets with rights. Its brand check, like Bynder's, is a model reviewing finished assets, with no published rules |
| [DTCG 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) | The first stable token format; Style Dictionary, Tokens Studio and Terrazzo implement it |

## Color from a brand color

| Source | What it does |
|---|---|
| [Radix custom palettes](https://github.com/radix-ui/website/blob/main/components/generate-radix-colors.tsx) | Twelve steps in OKLCH fitted to the nearest scale; **step 9 is the exact brand color**, with its text color; a brand color too close to the background falls back to the scale's own step 9 |
| [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) | Tonal palettes in HCT from a seed; the *fidelity* scheme keeps the seed itself as the primary container |
| [Leonardo](https://raw.githubusercontent.com/adobe/leonardo/main/packages/contrast-colors/README.md) | Colors solved from target contrast ratios against a background |
| [Atlassian](https://atlassian.design/foundations/color) · [Carbon](https://carbondesignsystem.com/elements/color/overview/) | `brand` is a role of its own, for primary actions and brand moments; selection, focus and links have theirs. Gray dominates; color is used sparingly |
| [Pantone Connect](https://documentation.xrite.com/docs/pantone-connect/) · [lcms-wasm](https://www.npmjs.com/package/lcms-wasm) | CMYK comes through an ICC profile; Pantone only through a licensed lookup |

## Type

| Source | What it says |
|---|---|
| [Google Fonts](https://developers.google.com/fonts/faq) · [Adobe Fonts](https://helpx.adobe.com/fonts/using/webfont-licensing.html) | OFL fonts may be self-hosted and used in logos and sold products; Adobe's may not be self-hosted and stop with the subscription |
| [next/font](https://nextjs.org/docs/app/api-reference/components/font) · [Fontaine](https://github.com/unjs/fontaine) · [Capsize](https://github.com/seek-oss/capsize) | Self-hosted at build, a fallback with the same metrics, so nothing shifts when the font arrives |
| [OpenType `name`](https://learn.microsoft.com/en-us/typography/opentype/spec/name) | Records 13 and 14 hold a font's license and its URL: a script reads them from the file |

## The assets a brand ships

| Source | What it says |
|---|---|
| [RealFaviconGenerator](https://realfavicongenerator.net/favicon-guides/understanding-favicon-elements) · [web.dev](https://web.dev/articles/maskable-icon) | `icon.svg` (light and dark), `favicon.ico`, a 96 px PNG for search, an **opaque** 180 px touch icon, manifest icons 192 and 512, a maskable 512 apart |
| [SVGO](https://svgo.dev/docs/preset-default/) | Its default keeps `viewBox` and `title` |
| [Satori · next/og](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image) | The share image drawn from a template with the brand's fonts, 1200×630, with its `alt` |
| [Gmail BIMI](https://knowledge.workspace.google.com/admin/security/set-up-bimi) | The inbox logo: SVG Tiny PS, square, 32 KB at most, DMARC enforced, a mark certificate |
| [webhint](https://webhint.io/docs/user-guide/hints/) | The manifest, the touch icon and `theme-color`, checked |

## Making a logo

| Source | What it does |
|---|---|
| [logo-design](https://github.com/kaankiziltug/logo-design-skill) (MIT, read at `e9eaddc`) | An agent skill: a brief with 3 to 5 adjectives, the category's clichés listed as off-limits, a word map, a mark type chosen; 8 to 12 one-line concepts, three built. **Black first, then color**; concepts shown **in greyscale** at a checkpoint, the kit built only for the one picked. Each SVG **rendered and looked at**; an audit (live text, rasters, filters, more than three colors, near-miss angles, details under 1/48); a test sheet (16 to 256 px, one color, reversed, squint, mirror, rotated, an app tile, a round avatar, beside competitors); a craft pass (each letter still reads, every junction clean, beside resolved marks). Its library of 1,432 logos belongs to their owners: study, never trace |

## What is missing everywhere

| Gap | Seen in |
|---|---|
| **No format for how the logo is used**: clear space, minimum size, the backgrounds it may sit on | `DESIGN.md` has no logo; Brandfetch lists files only |
| No check of a logo's contrast on every background it is **allowed** on, nor of its clear space | logo-design tests the backgrounds it is given; the rest is a model's review |
| No view of everything a brand change touches: tokens, icons, share images, email, print | `design.md diff` compares tokens only |
| The choice between a brand color and a UI color is nowhere recorded | Radix and Material handle it in code, silently |

What OpenPEDD takes is [`DEC-45`](../../decisions/DEC-45-brand-identity.md).
