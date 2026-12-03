---
title: The brand
description: Stage 3 · How a product's brand is created from its business, written as Brand Guidelines and packages/brand, applied by the design system, and changed by a rebrand
owner: Kevin
version: "1.2"
updated: "2026-12-02"
status: draft
---

# The brand

What the `Brand Guidelines` declare is [Brand Guidelines](../../foundations/brand/guidelines.md); why
the brand starts from the product and lives in files, [`DEC-45`](../../decisions/DEC-45-brand-identity.md).
This is how `/brand` makes them, and where they meet [the design system](system.md).

## When it runs [#when-it-runs]

| Case | Runs | Then |
|---|---|---|
| A new product, or one with no brand | `/brand`, inside the branding change ([open](../../open/README.md#the-roadmap)), after the `Business` is approved | `/design-brand` builds the `Brand System` from `packages/brand` |
| A product with a brand nobody wrote down | `/brand --extract`: the guidelines from what the code, the site and the client's files already use; the colors measured from the client's images; a logo that exists only as an image redrawn as vectors over it, never redesigned | The same |
| A rebrand | A change of its own, track `full` ([below](#a-rebrand)) | — |
| A piece the guidelines lack (an email template, a slide) | `/brand` on that part only, as a `proposal` delta | — |

## Making a brand [#making-a-brand]

| Step | Does | Who decides |
|---|---|---|
| 1. **From the product** | Reads the `Business` (problem, audience, positioning), `Market` and the definition; drafts the promise and three to five traits, each with what it leads to on screen, in words and in behavior | The product manager approves them with the definition |
| 2. **Around it** | `page-check` on the home page of each competitor the `Market` names: its colors and type, and its logo, to stand apart from them | — |
| 3. **The mark** | 8 to 12 one-line concepts across mark types, the category's clichés off-limits; three built in black, rendered and looked at, through `logo-sheet` (16 px to large, one color, reversed, squint, mirror, beside the competitors' marks); shown **in greyscale**. A client's logo is refreshed instead: what people recognize in it is kept ([`MKT-34`](../../foundations/market/brand-tools.md)) | The person picks one |
| 4. **Directions** | The picked mark with two or three palettes, type pairs and image styles, drawn side by side on the product's own screens and site, every one tied to a trait. Images the client brings (a photo, a sign, packaging) are measured for their colors first, each with its share of the surface | The person picks one |
| 5. **Tested, when people are reachable** | Five people per direction pick words from a list chosen first (NN/g's desirability method, [`ARCH-26`](../../foundations/architecture/research.md)) | — |
| 6. **The files** | Only for the picked direction: `packages/brand`, with tokens, the logo set and `logo.json`, icons, the share image, `fonts.json`, `DESIGN.md`; `brand-check` green | — |
| 7. **The guidelines** | Each part of the foundation, or `n/a` with why; the page a person reads, with downloads | `brand-judge`, then the person, at `design-merge` |
| 8. **Applied** | `/design-brand` turns it into the `Brand System`: the brand color as a step of its ramp, `brand` a role apart from action, focus and selection | — |

The name is cleared by a person: the agent searches the trademark registers of each market the
`Business` names, and lists what it found.

## A rebrand [#a-rebrand]

| Phase | Does | Done when |
|---|---|---|
| **Audit** | `scan-brand` over every app and package: icons, head tags, logos, fonts, the brand's colors written outside tokens, the name's spellings, emails, documents. Each found item is kept, changed or removed: what is kept is the equity | Every touchpoint has its row |
| **Strategy** | Only if the promise or the traits change; from the `Business`, as above | Approved with the definition |
| **Identity** | Steps 3 to 7 above, against the current brand as one of the directions | `brand-check` green |
| **Behind an opt-in** | The new tokens as a theme, behind a flag; color moves through the semantic tokens on its own, type and icons migrate; a codemod suggests, a person reviews | The whole product passes the sweep in both |
| **Rolled out** | By touchpoint: icons and logo first, then the site, the product, emails, documents; inside the team before outside; the share of users grows | Each touchpoint's row marked done |
| **Retired** | The new brand becomes the default, the old tokens, assets and flag are removed; a new domain keeps its redirects a year | `scan-brand` finds none of the old |

Perception is measured before and after with the same words, when people are reachable.

## Per track

| Track | What changes |
|---|---|
| `full` | The branding change, or a rebrand |
| `story` · `fix` | A part of the guidelines, as a `proposal` delta |
| `chore` | `/brand --extract` on a running product, no product IDs |
