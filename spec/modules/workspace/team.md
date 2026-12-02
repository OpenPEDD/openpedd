---
title: The team
description: Stage 0 · Who holds each role of the team in workspace.yaml, the check that keeps it right, who approves each gate, and human time by role
owner: Kevin
version: "1.0"
updated: "2026-12-02"
status: draft
---

# The team

What a role is, and the twelve a team has, is [`ENT-24`](../../foundations/domain/team-role.md); why,
[`DEC-44`](../../decisions/DEC-44-team-roles.md). This document is where a project says who holds each
one, and what reads it.

## Who holds each role [#who-holds-each-role]

`workspace.yaml` `team` ([`ENT-16`](../../foundations/domain/workspace.md)), one line per person:

```yaml
team:
  kevinchenar: { email: kevin@studio.test, roles: [product-engineer, product-manager] }
  figueroaignacio: { email: nacho@studio.test, roles: [product-designer, design-engineer] }
```

| Part | Is | Read by |
|---|---|---|
| The key | Their GitHub login | The gates: who may `/approve` ([`ARCH-13`](../../foundations/architecture/review.md#the-persons-last-step)) |
| `email` | Their git `user.email`, the `actor` of their events | `pedd time` |
| `roles` | One or more `key`s of [`ENT-24`](../../foundations/domain/team-role.md#the-roles) | Both |

The team changes by PR, like the rest of `workspace.yaml`. A person's own name never goes here: the
login and the email are what the tools already record.

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Status |
|---|---|---|---|---|---|
| `FR-WSP-14` | When `pedd check` runs and `workspace.yaml` has `team`, the system shall fail on a person with no role, a role `ENT-24` does not list, and an email two people share | A gate or an hour given to a role nobody can hold is lost | Team | `AC1` | `draft` |
| `FR-WSP-15` | When `pedd time` runs, the system shall show the hours by role: a message's time goes to the roles of its person that work in the step's stage, split evenly; outside a step, or when none works there, among all of theirs; a person not on the team, to `no role` | Calibrating the work by who did it, never ranking people | Team | `AC1` | `draft` |
| `FR-WSP-16` | When a person comments `/approve` on a PR that closes a [gate](../../foundations/domain/merge-gate.md), the system shall count it only from a member who holds one of the gate's roles; when nobody on the team holds one, from any member, saying on the PR which role was missing | The one who owns a gate decides it; a small team is never stopped | Team | `AC1` · `AC2` | `draft` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-WSP-14.AC1` | `team` with a role `ux-ninja`, a person with no role, and two people with one email | `pedd check` | It fails on each of the three, naming the person |
| `FR-WSP-15.AC1` | Kevin, `product-engineer` and `product-manager`, specifying; Nacho, `product-designer` and `engineer`, designing; someone not on the team | `pedd time` | Kevin's time splits between his two roles; Nacho's goes to `product-designer` alone; the other's to `no role` |
| `FR-WSP-16.AC1` | A team with a `product-designer`, and a PR closing `design-merge` | The `engineer` comments `/approve` | It does not count; the designer's does |
| `FR-WSP-16.AC2` | A team with no `product-designer` | Any member comments `/approve` on `design-merge` | It counts, and the PR says the role was missing |

## Next

`/approve` is counted by the pipeline once it reads `team` (`FR-WSP-16`); until then the repository's
branch rule decides who approves. `init` asking who holds each role is a later slice of
[`pedd init`](init.md#next-slices).
