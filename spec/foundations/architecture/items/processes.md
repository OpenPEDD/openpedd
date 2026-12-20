---
title: Processes
description: An item of Business · how the work is done, by whom, and with what result
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# Processes

An item of **Business** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | How the work is done, by whom, and with what result |
| **Its elements** | Each process: what starts it, who does it, the result it leaves and the objective it serves; its steps (who, what and with what) when more than one role takes part, it crosses modules or it branches |
| **Needs first** | [Goal](goal.md), [Roles](roles.md) |
| **Opens** | From the goal and the roles; from the [Initial Assessment](initial-assessment.md) too, when there is one. It has versions, not a *today* and a *tomorrow*: version 1 is designed at the start, and each development that changes it makes the next |
| **Done when** | Every process says its start, its roles, its result and its objective, and the role that runs each confirmed it |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | How the work will be done. Decided by: the client | `answered` |
| Source | [Goal](goal.md), [Roles](roles.md), and the client | `answered` |
| Transformation | Each process is asked first its result, then its start, then its steps in order, then what else may happen; the rare paths in a second round. Against the [Initial Assessment](initial-assessment.md), each gets its mark. What is a rule, a thing or a word goes to its own item | `answered` |
| Standard | [The form](#the-form). With steps when more than one role takes part, it crosses modules or it has alternatives. Who does the work confirms each, step by step, on another day than it was told | `verifiable` |
| View | [The list in order, and the steps of each](#the-view) | `answered` |
| Freshness | A development changes how the work is done: `specify` writes the planned version, `verify` proves it and makes it the current one. Each names its development | `answered` |

## The form [#the-form]

`foundations/business-map/processes.md`. **Asked** of a person · **read** from a document · **proposed** by the agent and confirmed · **computed** from other items, never written.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| `PRC` (`PRC-nn`) · `Process` | Proposed | — A verb and its object | The PRD links it, and does not repeat it |
| `Version` · `State` | Written by the stages | — `planned` until `verify` proves it, then `current` | Knowing what is true today |
| `Starts with` | Asked | What makes you start? | The flow's trigger |
| `Responsible` | Asked | If it is not done, who answers? One role | Who is told, and who confirms |
| `Roles` | Asked | Who else takes part? | Permissions, screens |
| `Result` | Asked | When it is finished, what is there that was not? | The acceptance criteria |
| `Objective` | Proposed | Does this help with…? | Dropping what serves nothing |
| `Mark` | Proposed | — Against the assessment: `kept` · `changed` · `taken` (the system does it) · `dropped`. Empty when the process is new | What changes for the people |
| `Module` | Proposed | — | [Modules](modules.md) |
| `Confirmed by` | Asked | Is this how it will be? What is missing? | Trusting it |
| Steps: `Step` · `Role` · `Does` · `Tool` · `Object` | Asked | And then? Who does that, and with what? | The flows of the PRD |
| Alternatives: `Flow` · `From` · `What changes` · `Ends in` | Asked | What happens when it goes another way? | The flows' alternates |

The next version goes under the current one, with only the fields it changes and its steps:

```markdown
### PRC-01 · Sell

| Step | Role | Does | Tool |
|---|---|---|---|
| 1 | Seller | Picks the box | System |

#### Version 2 · planned · DEV-007

| Field | Value |
|---|---|
| Result | A sale with its cost, and its receipt |

| Step | Role | Does | Tool |
|---|---|---|---|
| 1 | Seller | Picks the box and sends the receipt | System |
```

A step the system takes is recorded, so that *how it really goes* can be read later: the case, the process and its step,
the role, when it starts and when it ends ([`MKT-42`](../../market/goals-roles-processes.md)).

## The view [#the-view]

The processes in order, each with its start, its result and who answers. Open, its steps from left to right, one row per role,
so that each finds their own work. Two versions are compared on one drawing: what is new, gone or the same, with a color and a
symbol ([`MKT-42`](../../market/goals-roles-processes.md)). Version 1 is compared with the assessment; the next, with the one before.
