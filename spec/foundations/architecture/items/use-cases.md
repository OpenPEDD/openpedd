---
title: Use Cases
description: An item of Product · what each person can do with the system, from start to end, and how large each one is
owner: Kevin
version: "1.0"
updated: "2026-12-19"
---

# Use Cases

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What each person can do with the system, from start to end |
| **Its elements** | Each use case: a verb and its object, who does it, the process it serves, its module and its size |
| **Needs first** | [Roles](roles.md), [Processes](processes.md), [Modules](modules.md) |
| **Opens** | From the steps each process gives to the system, before any screen. Once a module's [PRD](prd.md) is written, each of its flows is one of them, with the same name |
| **Done when** | Every process that goes to a module has one, each says its size, and the client confirmed the list |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What is built, in which order, and how much fits in a month. Decided by: the client picks, the team sizes | `answered` |
| Source | [Roles](roles.md), [Processes](processes.md), [Modules](modules.md); once written, the flows of each PRD | `answered` |
| Transformation | Of each process, the steps the system takes part in are grouped by what one person finishes in one sitting. What the system does alone, on a schedule or a signal, is one too | `answered` |
| Standard | [The form](#the-form). A goal a person reaches, not a click nor a module; its size by [the rules below](#size) | `controlled` |
| View | `pedd size`: each one with its steps, its other paths, its size and the total; and the `use-cases` view, who does what | `answered` |
| Freshness | Its PRD is written: the size counted replaces the one expected. A development changes it: `pedd size --against` counts only what changed | `controlled` |

## The form [#the-form]

`foundations/use-cases.md`. A project with no list loses nothing: the flows of its PRDs are its use cases, and nothing is asked of it.

```markdown
| UC | Use case | Role | Process | Module | Size | Sequence |
|---|---|---|---|---|---|---|
| `UC-01` | Sell a box | Seller | `PRC-01` | `sales` | medium | |
| `UC-02` | Charge by card | Seller | `PRC-01` | `sales` | small | yes |
```

| Field | Filled | What is asked |
|---|---|---|
| `Use case` | Proposed | — A verb and its object; the PRD's flow takes the same name |
| `Role` | Proposed | Who does it? `System` when nobody does |
| `Process` | Proposed | — The one its steps come from |
| `Module` | Proposed | — |
| `Size` | Proposed | — `small` · `medium` · `large`, as expected. The flow's own count replaces it |
| `Sequence` | Proposed by the team | — `yes` when it meets [a test of a sequence](../definition-map.md#when-a-diagram-is-drawn) |

## Size [#size]

In **use case points**. Why this measure, and where it fails: [`MKT-29`](../../market/effort-measurement.md#use-case-points);
in a published comparison it came 21% off, where groups of experts averaged 37%
([Anda](https://www.inf.ufpr.br/andrey/ci162/docs/Anda-Comparing_Effort_Estimates_Based_on_UCP.pdf)).

| Steps and other paths | Size | Points |
|---|---|---|
| Up to 3 | `small` | 1 |
| 4 to 7 | `medium` | 2 |
| 8 or more | `large` | 3 |
| It needs a sequence | | 1 more |

| Rule | Why |
|---|---|
| **A step is one whole exchange**: someone does something and the system answers, or the system does something alone. Typing three fields is one | Written finer, the same work would weigh more |
| **The tool counts**, never a person. The count is fixed when the client confirms the PRD; a later change is another count | Both sides read the same number |
| **In a change, only what is added, changed or removed counts**, one point at least for each use case touched | Most work after the first version is on what exists |
| A flow another one includes counts once, where it is written | It is built once |
| Over 12 steps and paths, it is two use cases | Three points would hide its size |
| **It sizes a total, not one use case**: a month, a module, a project | One use case's size does not predict its hours |
| Points become hours only from the team's own measured time | [`MKT-29`](../../market/effort-measurement.md) |
