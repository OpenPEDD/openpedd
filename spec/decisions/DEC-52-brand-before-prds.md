---
title: "DEC-52 · The brand is level 2 of a definition: asked before any PRD, built or postponed on purpose, kept in one format"
description: A product with screens answers the brand right after its business context, with three answers; the identity is chosen among directions, the design system is built from it, and DESIGN.md is what agents read first
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# DEC-52 · The brand is level 2 of a definition: asked before any PRD, built or postponed on purpose, kept in one format

**Date:** 2026-12-03

The `Brand System` was required for a product with screens ([`ENT-02`](../foundations/domain/foundation.md)),
but no level of the [map of a definition](../foundations/architecture/definition-map.md) held it and the
interview took "none yet" with nothing after: in practice, skipped.

| Decided | Why |
|---|---|
| **The brand is level 2** of the map, after the business context and before any PRD; required when the product has screens | It comes from the audience and the positioning, and every screen depends on it |
| `specify` asks it with **three answers**: *I have one* (extracted), *make one* (the branding change), *later* (the UI library's default theme, the `Brand System` marked `pending`, and `design` warns on each screen built meanwhile) | It can wait; it is never skipped in silence |
| The branding change starts with **a brief** (three words of personality, the audience from `Business Context`, brands the client likes, competitors to look apart from) and shows **two or three directions** as the same sample screens in each; the client picks one, as a mockup is picked | A client chooses from what they see, not from a list of hex codes |
| **The logo** is the client's, or a designer's; without one, a **wordmark** in the chosen type is the start. A logo drawn by a model is never the final one | An identity is creative work with legal weight; a model's drawing is a placeholder |
| **One format**: the tokens in code are the source (W3C DTCG unless the project keeps them otherwise); **`packages/ui/DESIGN.md`** ([Google's format](../foundations/market/interface-design.md): tokens in YAML, then prose) is what an agent reads first, its values regenerated from the tokens on each change; Storybook is the catalog; `foundations/brand/` holds what was decided and why | Two real products already work this way (OpenPEDD's own brand and the Cloud's `packages/ui`); one place per value ([`RULE-01`](../foundations/rules/writing.md#rule-01)) |
| `Voice & Tone` is written in the same change | How it speaks is part of the brand, and the copy of the first screens needs it |
| The branding change edits the spec on its branch, each edit listed in the PR's `Spec` section ([`RULE-10`](../foundations/rules/cycle.md#rule-10)) | Deltas are gone ([`DEC-49`](DEC-49-lean-records.md)) |

The framework holds the method, the skills and the checks ([design system](../modules/design/system.md)).
Showing the directions and the brand to a client who does not use a terminal is the Cloud's.
