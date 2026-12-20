---
title: System Structure
description: An item of Architecture · which parts the system has inside, and how they connect
owner: Kevin
version: "1.1"
updated: "2026-12-20"
---

# System Structure

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What is inside the system: which blocks there are, and how they connect |
| **Its elements** | Front end, back end, the database, the jobs and the outside systems, with their connections; one `ADR` per choice with real options |
| **Needs first** | [Goal](goal.md), [Processes](processes.md), [General Requirements](general-requirements.md), [Modules](modules.md) |
| **Opens** | From the goal's constraints, the processes, the general requirements and the modules |
| **Done when** | Every module runs in a block, and every choice with real options has its `ADR` |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Which blocks there are and how they connect. Decided by: the team | `answered` |
| Source | [Goal](goal.md), [Processes](processes.md), [General Requirements](general-requirements.md), [Modules](modules.md), and the team | `answered` |
| Transformation | — | `unanswered` |
| Standard | — | `unanswered` |
| View | — | `unanswered` |
| Freshness | — | `unanswered` |
