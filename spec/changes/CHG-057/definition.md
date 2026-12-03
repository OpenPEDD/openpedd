---
title: "CHG-057 · The brand: definition"
description: The request — creating a product's brand, or rebranding it, from the product, written as Brand Guidelines and packages/brand, with the skills, scripts and judge that make and check it
owner: Kevin
version: "0.1"
updated: "2026-12-02"
status: draft
prds: [modules/design/brand.md]
---

# CHG-057 · The brand

**Scope:** the brand of a product, above its design system: strategy from the product, identity,
the guidelines, the files an agent reads, a rebrand, and who holds it. **Track:** `full`. Chained on
CHG-056 (the team's roles, the motion rules).

## What was asked

Ignacio, 2026-12-02: creating a brand or a rebrand, to make a style guide with every color and
everything else to keep in mind, for the skills and agents; tied to the product, so to product
engineering.

## Items

| Item | State | Client's words |
|---|---|---|
| What brand books hold, brand strategy and the product, rebrands, legal and deliverables, surveyed ([`MKT-33`](../../foundations/market/brand-guidelines.md)) | done | "contempla todo lo que haya que tener en cuenta" |
| What agents read to stay on brand, color from a brand color, type licenses, assets and their checks, surveyed ([`MKT-34`](../../foundations/market/brand-tools.md)) | done | "para crear las skills y agentes" |
| The brand starts from the product; two foundations; values in `packages/brand`; the brand color kept apart; a rebrand behind an opt-in ([`DEC-45`](../../decisions/DEC-45-brand-identity.md)) | done | "va de la mano con el product engineering" |
| `Brand Guidelines`: every part, where it lives, what checks it; `logo.json` ([guidelines](../../foundations/brand/guidelines.md)) | done | "un manual de estilo, tener en cuenta todos los colores" |
| Making a brand and a rebrand, step by step ([the brand](../../modules/design/brand.md)) | done | "creacion de branding o rebranding" |
| `/brand`, `scan-brand`, `brand-check`, `brand-judge` | done | "las skills y agentes" |
| The mark made and tested as the logo-design skill does: concepts in black, shown in greyscale, `logo-sheet` ([`MKT-34`](../../foundations/market/brand-tools.md)) | done | "quiero que veas esta skill" |
| `brand-designer`, the thirteenth role; `init` recommends it for a public site ([`ENT-24`](../../foundations/domain/team-role.md)) | done | — |
| Whether the branding change also needs the brand designer's approval (`Q-25`) | open | — |

## Summary

A product's brand is drawn from its business, written as `Brand Guidelines` with its values in
`packages/brand`, checked by `brand-check`, judged by `brand-judge`, and applied to screens by
`/design-brand`; a rebrand audits every touchpoint and ships behind an opt-in.
