---
title: The design system
description: Stage 3 · How a product's design system is built, documented as a catalog agents can read, and audited where it already exists
owner: Kevin
version: "1.3"
updated: "2026-12-07"
status: draft
---

# The design system

The screens of [design](prd.md) are made of the product's system ([`RULE-33`](../../foundations/rules/interface.md#rule-33)).
This is how that system is built when there is none, **documented when it exists but an agent cannot
read it**, and audited. What a `Brand System` declares, part by part, is in [Brand System](../../foundations/brand/README.md);
how its foundations are built, in [`DEC-38`](../../decisions/DEC-38-design-foundations.md). The brand it applies, written by `/brand`, is
[the brand](brand.md).

## When each runs [#when-each-runs]

| Skill | Runs | Does | Leaves |
|---|---|---|---|
| `/design-brand` | The branding change, right after the business context and before any PRD, when `specify` got *I have one* or *make one* ([`DEC-52`](../../decisions/DEC-52-brand-before-prds.md)), once `/brand` has written `packages/brand`; or to add a token, a theme or a catalog piece | Takes the brand's tokens from `packages/brand` (each brand color a step of its ramp, `brand` a role apart from action, focus and selection) and extracts the rest from what the code already uses, puts semantic roles on top, the scales and the themes, with **every pair of tokens that meets on screen tested for contrast in each theme**, and the first components, a story per state, and `Voice & Tone` | The tokens and components in `packages/ui`, its `DESIGN.md`; the `Brand System` and `Voice & Tone`, edited on the branch and listed in the `Spec` section |
| `/design-catalog` | On `adopt`, or before the first design change of a product whose components exist but are not documented; again when `scan-pieces --list` shows pieces an agent cannot pick | **Documents what exists, without changing it**: each piece's docblock (what it is for, when to use it and when not, naming the piece to use instead), a story per variant and state, its status, the stories run with axe in light and dark. Pieces that do the same thing are proposed for deprecation, with their replacement | Stories and docblocks in the code; the catalog in the `Brand System`, listed in the `Spec` section; the deprecations proposed |
| `/design-audit` | On `adopt`, before the branding change, before a launch, or on request | Measures the screens that exist, in every state, width and theme, against the `Brand System`, the catalog, the interface rules and WCAG 2.2 AA; each finding as [`ARCH-14`](../../foundations/architecture/review-lenses.md#interface-findings) names it, grouped by cause | An `Audit Report`, 3,000 tokens without screenshots or its appendix: each finding grouped by cause and heaviest first, each item as written with its ID in parentheses ([`RULE-20`](../../foundations/rules/cycle.md#rule-20)); one proposed `fix` change per cause; a `Q` per fact it could not get; which checks ran; the visual debt in numbers, as an appendix. It fixes nothing |

On a running product they run in this order: the catalog first, since an audit and every later
screen read it; then the audit; then `/brand --extract` and the branding change, extracting the
`Brand Guidelines` and the `Brand System` from all three.

## The catalog [#the-catalog]

**A piece the catalog does not show does not exist for an agent** ([`MKT-06`](../../foundations/market/component-catalogs.md)):
it reads the docblock above a story's meta to pick a piece, and redraws the piece when there is none.

| Rule | Why |
|---|---|
| The most used pieces are documented first, counted by `scan-pieces` over the app | They are the ones every screen picks from |
| A piece's variants and states come from its code and from how the app already uses it, never invented | A story of a state the piece cannot reach misleads the agent that reads it |
| A piece is `stable` only with two real uses, a story per state, its docblock, and axe green in light and dark; otherwise `experimental` ([`DEC-38`](../../decisions/DEC-38-design-foundations.md)) | The status is evidence, not a wish |
| Two pieces that do the same thing: the one used most stays, the other is proposed `deprecated` with it as its replacement. Nothing is removed here | Removing is a change of its own, after every use has moved |
| Behavior and props are not changed; vendor code is wrapped, never edited | Documenting and changing are kept apart |
| Without Storybook, the docblocks and statuses are written, and the catalog tool is proposed in the PR | The docblock alone already tells an agent what the piece is for |

## Per track

| Track | What changes |
|---|---|
| `full` · `story` | The catalog grows with each new piece, story and docblock first ([design](prd.md#closing-passes)) |
| `chore` | `/design-catalog` runs as a change of its own: no product IDs, no screens changed |
