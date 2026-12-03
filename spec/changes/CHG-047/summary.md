---
title: "CHG-047 · The design skills, fixed after a full run: summary for Kevin"
description: One page — what a full run of the design and build skills on a real product found, and the rules it changed
owner: Kevin
version: "1.1"
updated: "2026-12-03"
---

# CHG-047 · The design skills, fixed after a full run

Stage: `specify`. Built on CHG-046. Asked: fix the 51 findings of a full run of `/design-catalog`,
`/design-audit`, `/design`, `design-judge`, `/build` and `/design-research` on a Next and Storybook
monorepo with no `pedd`, no MCP and no change number.

| What | Where |
|---|---|
| The view that draws a screen's main content confirms its state; the contract holds on live data; a product's own development menu reads the contract on top of its own; each role signs in as its seeded test user, credentials from the environment; a page is measured once it settles, never at a fixed delay | [`ARCH-25`](../../foundations/architecture/screen-checks.md#the-url-contract) |
| Against the base, both sides measured the same way; a base without the contract compared in the default state only; a first plan generated from the routes; work with no change keeps its evidence in `design-runs/` | [`ARCH-25`](../../foundations/architecture/screen-checks.md#against-the-base) |
| Zoom at 200 % and text spacing as sweep modes; the catalog's stories with axe from a static build; token pairs as the `Brand System` declares them, only new or worse ones failing against the base | [`ARCH-25`](../../foundations/architecture/screen-checks.md#the-tools) · [Brand System](../../foundations/brand/README.md) |
| A failure met by one role, width or theme drops one level; one the base already has is marked `predates`, outside the verdict, proposed as a `fix` | [`ARCH-14`](../../foundations/architecture/review-lenses.md#interface-findings) · [design](../../modules/design/prd.md#judge) |
| Options drawn in their ideal state with each element labelled as its catalog piece; the canvas is never evidence | [design](../../modules/design/prd.md#procedure) |
| The Audit Report's numbers in an appendix outside its budget | [design system](../../modules/design/system.md#when-each-runs) · [`RULE-04`](../../foundations/rules/writing.md#rule-04) |
| A study with two groups of users is two rounds; the prototype speaks the participants' language | [`ARCH-26`](../../foundations/architecture/research.md#when) |
| `build` without `pedd` or its MCP; the seam answers a forced state first | [build](../../modules/build/prd.md#with-screens) |

Built with it: `pedd install` (the skills and agents into `.claude/`), fixes to every measuring script,
and `axe-stories` and `plan-from-routes`. Each finding's result is in the PR.
