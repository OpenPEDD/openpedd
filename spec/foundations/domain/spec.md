---
title: Spec
description: ENT-01 · The single source of truth of a product
owner: Kevin
version: "1.6"
updated: "2026-12-20"
---

# ENT-01 · Spec

The spec is **what governs** in a product: what it does, for whom, and the rules it follows.
Everything else (code, mockups, tests, API Reference, Help Center, tasks) is a
[`Derived Artifact`](derived-artifact.md) of it. It lives in a `spec/` folder of the product's monorepo (`mono`, the default), or in its own repo (`split`)
([`ENT-16`](workspace.md)) and is read by people through the reader and by agents through the MCP.

One spec describes one [`Product`](product.md). Inside it, the hierarchy is **Product → Module →
PRD → Requirement**: what applies to the whole product lives in the foundations; what applies to one
[`Module`](module.md) lives in its PRDs.

## Layers

| Layer | Folder | Holds | IDs |
|---|---|---|---|
| Foundations | `foundations/` | What applies to the whole product, read before every stage ([`ENT-02`](foundation.md)) | `BIZ` · `MKT` · `MKG` · `ENT` · `RULE` · `ARCH` · `SEC` · `INT` · `EVT` |
| Modules | `modules/<module>/` | One or more PRDs per module: flows, requirements, criteria, contracts | `FR-<MOD>-nn` · `NFR-<MOD>-nn` |
| Decisions | `decisions/` | Records that close questions, and architecture decisions | `DEC-nn` · `ADR-nn` |
| Open | `open/` | What does not govern yet ([`ENT-19`](open-item.md)) | `Q-nn` |
| Reports | `reports/code-review.md` | The last [code review](../architecture/code-review.md) of the whole code | — |
| Changes | `changes/<DEV>/` | A change's definition and evidence, on its branch ([`ENT-06`](change.md)) | `DEV-nnn` |
| Designs | `designs/` | Reference images only: the mockups live in the code ([`ARCH-06`](../architecture/branches.md)) | — |

## Fields of a document

| Field | What it says |
|---|---|
| `title` · `description` | Its name and one line |
| `owner` | Who answers for it |
| `version` | Bumps with every merged change; the history of each version is `git log` ([`DEC-49`](../../decisions/DEC-49-lean-records.md)) |
| `updated` | The real date of the last merge |
| `status` | In `modules/` only: the lifecycle of [`ENT-03`](requirement.md#lifecycle) |

## Invariants

| Invariant | Why |
|---|---|
| Every ID is unique across the spec and never reused | [`RULE-03`](../rules/writing.md#rule-03) |
| It changes only where a person sees each edit: listed in the pull request's `Spec` section, approved at the merge | [`RULE-10`](../rules/cycle.md#rule-10) |
| Each criterion has a test named with its ID | The test is what fails when the definition and the code part |
| A spec may reference another spec, read-only, by ID | A private spec can build on a public one without redefining it ([`ARCH-03`](../architecture/workspace.md)) |
