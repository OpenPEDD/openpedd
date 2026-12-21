---
title: Authentication
description: An item of Architecture · how each person gets in, through each access point
owner: Kevin
version: "1.2"
updated: "2026-12-21"
---

# Authentication

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | How each person gets in, through each access point |
| **Its elements** | Each access point, and how each role signs in through it. The only place sign-in is written; what each role may do once in is [Permissions](permissions.md)' ([`DEC-68`](../../../decisions/DEC-68-one-place-per-datum.md)) |
| **Needs first** | [Roles](roles.md), [System Structure](system.md), [Environments](environments.md) |
| **Opens** | From the roles, the system and the environments |
| **Done when** | Every role has a way in through every access point it uses |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | How each one gets in. Decided by: the team | `answered` |
| Source | [Roles](roles.md), [System Structure](system.md), [Environments](environments.md), and the team | `answered` |
| Transformation | — | `unanswered` |
| Standard | — | `unanswered` |
| View | — | `unanswered` |
| Freshness | — | `unanswered` |
