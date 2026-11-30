---
title: "CHG-046 · The catalog and build: summary for Kevin"
description: One page — documenting a product's existing components as a catalog an agent can read, and the build stage's skills, which wire the design without losing what it measured
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# CHG-046 · The catalog and build

Stage: `specify`. Built on CHG-045. Asked: a skill that documents the components a product already has,
and the build stage's skills, which had none.

| What | Where |
|---|---|
| The design system gets its own document: the branding change, **the catalog** and the audit, and the order they run in on a running product (catalog, audit, branding). The design stage's PRD points to it | [The design system](../../modules/design/system.md) · [design](../../modules/design/prd.md) |
| `/design-catalog`: each existing piece's docblock (what it is for, when to use it, what to use instead), a story per variant and state, its status on evidence, axe in light and dark; duplicates proposed for deprecation; most used first; no piece changed | [The design system](../../modules/design/system.md#the-catalog) |
| Build with screens: the seam filled with the real calls, every state still reachable, the wired screens measured against the screenshots and accessibility trees the design merged, nothing new from the scans; a difference that is not a defect is a `deviation` | [build](../../modules/build/prd.md#with-screens) · [`ARCH-25`](../../foundations/architecture/screen-checks.md) |
| `adopt` offers the catalog, then the audit | [workspace](../../modules/workspace/prd.md#adopting-a-running-product) |

Built with it: the skills `/design-catalog`, `/build`, `/build-batch` and `/build-findings`, and
`scan-pieces --usage`, which orders the catalog by how often each piece is used. Nothing has run on a
real product yet.
