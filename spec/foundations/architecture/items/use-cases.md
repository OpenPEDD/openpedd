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
| **Its elements** | Each use case: a verb and its object, who does it, what it serves and its size; later, its module |
| **Needs first** | [Goal](goal.md), [Roles](roles.md), [Processes](processes.md), [Rules](rules.md), [Entities](entities.md) |
| **Opens** | From [its four sources](#sources), before the modules and any screen. Once a module's [PRD](prd.md) is written, each of its flows is one of them, with the same name |
| **Done when** | The four sources were walked, each use case says what it serves and its size, and the client confirmed the list |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What is built, in which order, and how much fits in a month. Decided by: the client picks, the team sizes | `answered` |
| Source | [Goal](goal.md), [Roles](roles.md), [Processes](processes.md), [Rules](rules.md), [Entities](entities.md); once written, the flows of each PRD | `answered` |
| Transformation | [Its four sources](#sources), walked in order. Steps are grouped by what one person finishes in one sitting | `answered` |
| Standard | [The form](#the-form). A goal a person reaches, not a click nor a module; its size by [the rules below](#size) | `controlled` |
| View | `pedd size`: each one with its steps, its other paths, its size and the total; and the `use-cases` view, who does what | `answered` |
| Freshness | Its PRD is written: the size counted replaces the one expected. A development changes it: `pedd size --against` counts only what changed | `controlled` |

## Its four sources [#sources]

Processes alone are not enough: in two real products, about a third of the use cases were in modules whose definition names no process: access, contacts, settings, notices and reports.

| Walked | What is asked | It gives |
|---|---|---|
| Each [process](processes.md) | Which steps does the system take part in? | What the work needs |
| Each [entity](entities.md) | Who creates it, sees it, changes it and ends it? A state nobody can reach is a missing use case ([matrix](https://condor.depaul.edu/jbernste/is315_CRUDmatrix.htm)) | Contacts, catalogs, settings |
| Each [rule](rules.md) | What does the system do alone, on a schedule or a signal, so that it holds? What happens when it is broken? | Notices, and the other paths of the rest |
| Each objective of the [goal](goal.md), and each [role](roles.md) | Who looks at whether it is met? How does each role get in? | Reports, access |

## What it gives to the rest [#gives]

| Item | Takes |
|---|---|
| [Modules](modules.md) | The groups: use cases that work on the same entities. Its `Module` is written then |
| [Screens and Navigation](screens-and-navigation.md) | What has to happen on a screen: one with nowhere to happen is a missing screen |
| [Permissions](permissions.md) | The first actions, and who does each |
| [Integrations](integrations.md) | Which ones need an outside service, before any PRD |
| [PRD](prd.md) | Its flows, named; their paths become its criteria |
| The month's plan | What fits, and in which order |

## Why Product

It says what the system does, so it is not *Business*: how people work is in [Processes](processes.md). It is not *Domain*,
which says what a thing is and what must hold, with or without a system. It stays the same with another technology, so it is not
*Architecture* ([which part](../definition-map.md#which-part)).

## The form [#the-form]

`foundations/use-cases.md`. A project with no list loses nothing: the flows of its PRDs are its use cases, and nothing is asked of it.

```markdown
| UC | Use case | Role | Serves | Module | Size | Sequence |
|---|---|---|---|---|---|---|
| `UC-01` | Sell a box | Seller | `PRC-01` | `sales` | medium | |
| `UC-02` | Charge by card | Seller | `PRC-01` | `sales` | small | yes |
| `UC-03` | Add a client | Seller | `ENT-02` | `contacts` | small | |
```

| Field | Filled | What is asked |
|---|---|---|
| `Use case` | Proposed | — A verb and its object; the PRD's flow takes the same name |
| `Role` | Proposed | Who does it? `System` when nobody does |
| `Serves` | Proposed | — The process, entity, rule or objective it comes from: `PRC-nn` · `ENT-nn` · `RULE-nn` · `OBJ-nn` |
| `Module` | Proposed | — Empty until [Modules](modules.md) is cut |
| `Size` | Proposed | — `small` · `medium` · `large`, as expected. The flow's own count replaces it |
| `Sequence` | Proposed by the team | — `yes` when it meets [a test of a sequence](../definition-map.md#when-a-diagram-is-drawn) |

## How each one is written [#writing]

As in appendix A of [Anda](https://www.inf.ufpr.br/andrey/ci162/docs/Anda-Comparing_Effort_Estimates_Based_on_UCP.pdf), whose template follows Cockburn's: the same fields, in the same order
(Kevin, 2026-12-19). UML draws the diagram and gives no template for the text. **Decided, not built yet**: until then a PRD's flow
is written as [its sections say](../../../modules/README.md), and `pedd` reads that.

| Field | Holds | In a flow today |
|---|---|---|
| Use case id and name | Its ID; a verb and its object | Its heading |
| Scope and level | Of which system, and whether it is a person's goal or a part of one | Missing |
| Goal in context | What the person gets | Missing |
| Preconditions | What is true before it starts; *none* is said | Missing |
| Primary actor | Who starts it | The role of its steps |
| Secondary actors | Who or what else takes part, such as a bank; *none* is said | Missing |
| Main scenario | The numbered steps, each said with its subject (*System shows…*, *Seller picks…*), to the end in success | The steps table |
| Alternatives | Each with the step it leaves and a letter: `3a`, its condition; then `3a1`, `3a2`, to its end, in success or failure | The table of alternate and exception flows, with no steps of their own |
| Variations | What changes in a detail, with no path of its own | Missing |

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
| **A step is one action of one side**, the person or the system, as in [the example](#writing), whose six steps count as six. Typing three fields is one | Written finer, the same work would weigh more |
| **The tool counts**, never a person. The count is fixed when the client confirms the PRD; a later change is another count | Both sides read the same number |
| **In a change, only what is added, changed or removed counts**, one point at least for each use case touched | Most work after the first version is on what exists |
| A flow another one includes counts once, where it is written | It is built once |
| Over 12 steps and paths, it is two use cases | Three points would hide its size |
| **It sizes a total, not one use case**: a month, a module, a project | One use case's size does not predict its hours |
| Points become hours only from the team's own measured time | [`MKT-29`](../../market/effort-measurement.md) |
