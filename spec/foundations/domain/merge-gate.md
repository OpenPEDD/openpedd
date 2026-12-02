---
title: Merge Gate
description: ENT-09 · The only way into the spec
owner: Kevin
version: "1.3"
updated: "2026-12-02"
---

# ENT-09 · Merge Gate

A merge gate is **the only place where something enters the spec**. There are four:

| Gate | At the end of | Decided by |
|---|---|---|
| `spec-approval` | `specify` | A `product-manager` or a `product-engineer` |
| `architecture-merge` | `architect` | An `engineer` or a `product-engineer`; automatic in `delegated` mode when the deltas touch only the how ([`RULE-16`](../rules/cycle.md#rule-16)). The architecture branch merges into the change branch |
| `design-merge` | `design` | A `product-designer` or a `product-engineer`. The design branch merges into the change branch |
| `acceptance-merge` | `accept` | A `product-manager` or a `product-engineer`. The change branch merges into the base ([`ARCH-06`](../architecture/branches.md)) |

The roles are [`ENT-24`](team-role.md)'s; when nobody on the team holds one, any member decides, and
the PR says which role was missing ([the team](../../modules/workspace/team.md)).

**Conflicts.** `architect` and `design` run in parallel and may touch the same ID. The one that merges
second shows the conflict in its `Delta Report`, and the person chooses. `plan` does not start while
either gate is open ([`RULE-19`](../rules/cycle.md#rule-19)).
