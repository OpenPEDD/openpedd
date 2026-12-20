---
title: Permissions
description: An item of Product · who may do what, on which rows
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# Permissions

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Who may do what, on which rows |
| **Its elements** | Each action, with a scope per role: `yes`, `own unit`, `own` or `no` ([`ENT-02`](../../domain/foundation.md#owners-and-roles)) |
| **Needs first** | [Roles](roles.md), [Processes](processes.md), [Modules](modules.md), [Use Cases](use-cases.md), [Screens and Navigation](screens-and-navigation.md) |
| **Opens** | From who does each use case, over the modules and the screens |
| **Done when** | Every action of every screen has a scope for every role |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Who may do what, and on what. Decided by: the client | `answered` |
| Source | [Roles](roles.md), [Processes](processes.md), [Modules](modules.md), [Use Cases](use-cases.md), [Screens and Navigation](screens-and-navigation.md), and the client | `answered` |
| Transformation | — | `unanswered` |
| Standard | — | `unanswered` |
| View | — | `unanswered` |
| Freshness | — | `unanswered` |
