---
title: Roles
description: An item of Business · which functions there are, and what each one answers for
owner: Kevin
version: "1.1"
updated: "2026-12-18"
---

# Roles

An item of **Business** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Which functions there are, and what each one answers for |
| **Its elements** | Each role: its name, what it answers for, and where it counts (everywhere, or in a group) |
| **Needs first** | [Goal](goal.md) |
| **Opens** | From the goal and the positions there are, or will be. It is repeated when the design of a process calls for a new role |
| **Done when** | Every person the processes name holds a role, and no two roles answer for the same thing |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Which functions are distinct. Decided by: the client | `answered` |
| Source | [Goal](goal.md), and the client | `answered` |
| Transformation | From the positions and from who each process names: each person becomes the role of what they do, one per function even when one person holds several. Two that would do exactly the same are asked about, and are one unless something tells them apart | `verifiable` |
| Standard | [The form](#the-form). Named for the function, never the person. Each says what it answers for, and no two say the same | `verifiable` |
| View | [The matrix of roles and processes](#the-view), and a card per role | `answered` |
| Freshness | A process asks for a role that does not exist, or leaves one with nothing to do. `pedd check` finds both on every change | `verifiable` |

## The form [#the-form]

The `Roles` table of `Roles & Permissions` ([`ENT-02`](../../domain/foundation.md#owners-and-roles)). **Asked** of a person · **read** from a document · **proposed** by the agent and confirmed · **computed** from other items, never written.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| `Role` | Asked | What do you call who does this? | Every process, permission and screen |
| `Answers for` | Asked | If this goes wrong, what do people come to you for? | Telling two roles apart |
| `Held in` | Proposed | Does it count everywhere, or in one branch or team? `outside` for who takes part and is not of the business | [Permissions](permissions.md) |
| Responsible for · Takes part in | Computed | — From [Processes](processes.md) | Finding a role with too much, or with nothing |

```markdown
| Role | Answers for | Held in |
|---|---|---|
| Plant supervisor | That every order leaves complete and invoiced | everywhere |
| Supermarket | — | outside |
```

## The view [#the-view]

Roles by processes: the cell says *responsible* or *takes part*. Two equal columns are asked about, and so is an empty one; it is
a question, not an error ([`MKT-42`](../../market/goals-roles-processes.md)). Outside parties go apart. The card of a role shows what it answers
for and its processes.
