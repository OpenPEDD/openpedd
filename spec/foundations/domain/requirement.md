---
title: Requirement
description: ENT-03 · A functional or non-functional requirement, and its lifecycle
owner: Kevin
version: "1.5"
updated: "2026-12-03"
---

# ENT-03 · Requirement

A requirement is one verifiable statement in a PRD. There are two kinds:

| Kind | ID | Says | Drives |
|---|---|---|---|
| `FR`, Functional Requirement | `FR-<MOD>-nn` | What the user does or sees | Design |
| `NFR`, Non-Functional Requirement | `NFR-<MOD>-nn` | What the system does: time, volume, reliability, integrations | Architecture |

Requirements are written in **EARS**: *"When `<trigger>`, the system shall `<response>`"*. A `NFR`
with a time or a volume carries the number. Every `FR` has at least one
[`Acceptance Criterion`](acceptance-criterion.md).

## Fields

| Field | What it holds |
|---|---|
| `id` | `FR-<MOD>-nn` or `NFR-<MOD>-nn`, never reused |
| `statement` | The EARS sentence |
| `reason` | Why, in one line, in the same cell ([`RULE-06`](../rules/writing.md#rule-06)) |
| `roles` | Who may trigger it, from `Roles & Permissions` |
| `criteria` | Its `AC` IDs |
| `depends_on` | The IDs in other modules it needs to work: a table, a tool, an event. `build` checks they are `live` before it starts |
| `status` | Its place in the lifecycle below, in the `Status` column of its PRD's requirements table. In a PRD without the column, the PRD's status ([`DEC-28`](../../decisions/DEC-28-requirement-status-column.md)) |

## Lifecycle [#lifecycle]

The lifecycle applies to **each requirement and to the PRD**. A PRD's status is that of its least
advanced requirement, and `pedd check` fails when they disagree. A user story touches two requirements, not the whole PRD.

| Status | Means | Set by |
|---|---|---|
| `draft` | Being defined | `specify`, on start |
| `specified` | Approved on the pull request; waiting for design or build | `specify`, when a person approves the definition |
| `designed` | Its mockup picked, or nothing visible to design | `design` |
| `building` | Its tasks and red tests written; under construction | `build`, on start |
| `in_review` | Built and verified; a person reads the findings in the pull request | `verify` |
| `accepted` | Merged into the base, not launched | The merge |
| `live` | What customers have | The launch ([`ARCH-08`](../architecture/release.md)) |
| `changing` | Was `live`; a change is editing it. Back to `live` at its launch | `specify`, when the change's definition is approved |
| `deprecated` | Retired. The ID stays dead | Whoever retires it, with a `DEC` |

A status is moved by a stage, never by hand ([`RULE-18`](../rules/cycle.md#rule-18)).
