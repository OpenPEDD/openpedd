---
title: "DEC-44 · A team's roles are named as the industry names them, held by people, and asked for at the gates"
description: Thirteen roles, each with the stages it works in and the gates it approves; one person holds several; who holds which lives in workspace.yaml team; skills stay cut by task
owner: Kevin
version: "1.1"
updated: "2026-12-02"
---

# DEC-44 · A team's roles are named as the industry names them, held by people, and asked for at the gates

**Date:** 2026-12-02

**The team that builds a product is described by its roles, not by its people**: thirteen, each named
as the industry names it, with the stages its work happens in and the gates it approves
([`ENT-24`](../foundations/domain/team-role.md)).

| Case | What happens |
|---|---|
| A person on the team | One entry in `workspace.yaml` `team`: their GitHub login, their git email and the roles they hold ([`ENT-16`](../foundations/domain/workspace.md)) |
| One person, several roles | Normal: a team of two holds all thirteen between them |
| A project starts | `init` recommends the roles the product needs from what its folder has, and asks who holds each, starting from who committed ([the team](../modules/workspace/team.md#what-init-asks)) |
| A gate closes | `/approve` counts from a member who holds one of the gate's roles; when nobody on the team holds one, from any member, and the PR says which role was missing ([`ARCH-13`](../foundations/architecture/review.md#the-persons-last-step)) |
| `pedd time` by role | A message's time goes to the roles of that person that work in the step's stage, split evenly among them; outside a step, or when none works there, among all of theirs; a person not on the team, to `no role` |
| A title with no row (service designer, delivery manager, translator) | Held as the nearest role ([`ENT-24`](../foundations/domain/team-role.md#the-roles)) |
| Skills and agents | Stay cut by task (`/design-research`, `/design-catalog`), never one agent per role: a role says who decides, a skill says how the work is done |

**Why:** the design stage asked for a "designer", and a team has a researcher, a product designer, a
content designer and a design engineer, each owning a different part of it. Named as the industry
names them ([`MKT-30`](../foundations/market/team-roles.md)), each is read the same by every person who
joins. A gate that any approver may close lets a change through that the one who owns it never saw;
one that requires a role nobody holds stops a small team, hence the fallback. **Time is read by role
to calibrate the work, never to rank people** ([process metrics](../modules/cycle/prd.md#process-metrics)).
