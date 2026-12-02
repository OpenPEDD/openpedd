---
title: "CHG-056 · The team's roles: definition"
description: The request — the roles of a product team, research and design to frontend, named as the industry names them, held by people, asked for at the gates and read by pedd time
owner: Kevin
version: "0.1"
updated: "2026-12-02"
status: draft
prds: [modules/workspace/team.md]
---

# CHG-056 · The team's roles

**Scope:** who builds the product, by role: the domain, the gates, the workspace, `pedd check` and
`pedd time`. **Track:** `full`.

## What was asked

Ignacio, 2026-12-02: add UX researcher, UX designer and product designer, and the other roles a team
needs for frontend engineering to be well covered.

## Items

| Item | State | Client's words |
|---|---|---|
| How the industry defines each role, surveyed ([`MKT-30`](../../foundations/market/team-roles.md)) | done | "y todo lo que haya que tener en cuenta" |
| Twelve roles with their stages, the gates they approve and what each owns ([`ENT-24`](../../foundations/domain/team-role.md), [`DEC-44`](../../decisions/DEC-44-team-roles.md)) | done | "UX Researcher, UX Designer, and Product Designer" |
| UX and interaction designer as parts of the product designer, not a row of their own | done | — |
| The frontend roles: design engineer, design systems, frontend engineer, accessibility specialist, QA | done | "que el frontend engineering este bien contemplado" |
| `workspace.yaml` `team` and its check (`FR-WSP-14`), `pedd time` by role (`FR-WSP-15`) | done | — |
| Each gate decided by its roles (`FR-WSP-16`), counted by the pipeline | open | — |
| `init` recommends the roles the product needs from what its folder has, and asks who holds each, starting from who committed (`FR-WSP-17`, `FR-WSP-18`) | done | "que init pregunte los roles del equipo, o mejor que los recomiende tambien" |
| Whether accessibility or content also approve a change with screens (`Q-25`) | open | — |

## Keep in mind

| What | Why |
|---|---|
| A role is not a person, and time by role calibrates the work, never ranks people | [Process metrics](../../modules/cycle/prd.md#process-metrics) |
| Skills stay cut by task; no agent per role | A role says who decides, a skill how the work is done |

## Summary

A team is described by twelve roles named as the industry names them; `init` recommends the ones the product needs and asks who holds each, `workspace.yaml` `team` keeps it, `pedd check` keeps it right, and `pedd time` reads hours by role.
