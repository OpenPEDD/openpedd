---
title: Integrations
description: An item of Architecture · who the product connects with, and what is exchanged
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# Integrations

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Who the product connects with, and what is exchanged |
| **Its elements** | Each provider: what it is used for, its sandbox and limits, and whether there is access; then its operations, what goes in and out and what happens when it fails |
| **Needs first** | [Processes](processes.md), [Use Cases](use-cases.md), [System Structure](system.md) |
| **Opens** | Each provider from the processes, the use cases that need a sequence and the system, at the start, so a missing access is found early; its operations with each PRD, from the entities, permissions, authentication, data and environments |
| **Done when** | Every provider has access confirmed, and every operation says what happens when it fails |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Who it connects with, and what is exchanged. Decided by: the client and the team | `answered` |
| Source | [Processes](processes.md), [Use Cases](use-cases.md), [System Structure](system.md), and the client | `answered` |
| Transformation | — | `unanswered` |
| Standard | — | `unanswered` |
| View | — | `unanswered` |
| Freshness | — | `unanswered` |
