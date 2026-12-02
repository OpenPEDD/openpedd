---
title: "DEC-45 · A product's brand starts from its product, lives in files an agent reads, and is applied to screens by its Brand System"
description: Brand Guidelines as a foundation of their own, from the business; the values in packages/brand; the brand color kept apart from the UI's; a rebrand as a change behind an opt-in; checked by tools
owner: Kevin
version: "1.0"
updated: "2026-12-02"
---

# DEC-45 · A product's brand starts from its product, lives in files an agent reads, and is applied to screens by its Brand System

**Date:** 2026-12-02

| What | Decided |
|---|---|
| Two foundations | `Brand Guidelines`: what the brand is and how it is used anywhere ([how they are written](../foundations/brand/guidelines.md)). `Brand System`: how screens are made of it. `Voice & Tone` stays its own |
| Where the brand comes from | **The product**: its promise and traits are drawn from the `Business` (problem, audience, positioning), each trait turned into a visual, a content and an interaction decision |
| Where its values live | `packages/brand`: brand tokens in DTCG, the logo set with how it is used, icons, the share image, fonts with their licenses. The spec keeps the decisions and their reasons |
| The brand color | Kept exact, as one solid step of its ramp; where it fails as a UI color, it stays a `brand` role and actions take the nearest step that passes, with the ratio recorded |
| A rebrand | A change of its own: the touchpoints audited first, the new brand behind an opt-in, rolled out by touchpoint, then the default, then the old removed ([the brand](../modules/design/brand.md#a-rebrand)) |
| What a person decides | The directions to explore and the one chosen; whether a name is clear to register; a font's commercial license |
| Who holds it | The `brand-designer`; without one, the `product-designer` ([`ENT-24`](../foundations/domain/team-role.md)) |

**Why:** a brand is a promise kept by every experience of the product, not a logo
([`MKT-33`](../foundations/market/brand-guidelines.md)); one written apart from the business drifts
from what the product is. The formats agents read today (`DESIGN.md`, a skill's prose) carry colors
and type but no logo, clear space or license, and the brand checks on offer are a model's opinion
([`MKT-34`](../foundations/market/brand-tools.md)): OpenPEDD writes those as files and checks them
with scripts. Every rebrand surveyed that changed a running product shipped behind a flag and kept
color in the semantic tokens.
