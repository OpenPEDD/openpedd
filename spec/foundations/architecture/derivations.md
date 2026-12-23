---
title: Derivations
description: ARCH-34 · The named steps that complete each item from others, who confirms each, and the three deliveries of a new project
owner: Kevin
version: "1.1"
updated: "2026-12-23"
---

# ARCH-34 · Derivations

A **derivation** is a named step that takes data from some items and completes another. The 25 live in one place,
`DERIVATIONS` of the [reader](reader.md); this table shows them, and a test keeps both the same
([`DEC-75`](../../decisions/DEC-75-derivations-and-impact.md)). What each item needs first, what is left to review when one changes
and the next step of `pedd status`, of a product or [a development](checklist.md#next-step), are read from it.

| # | Derivation | Uses | Completes | Decides | Confirms | Stage | Delivery |
|---|---|---|---|---|---|---|---|
| 1 | Goal Definition | — | Goal | What is in and what is out | The client | `specify` | 1 |
| 2 | Role Identification | Goal | Roles | Which functions are distinct, and what each answers for | The client | `specify` | 1 |
| 3 | Process Assessment | Goal, Roles | Initial Assessment | Which work is in, and where each piece starts and ends today | Who does the work | `specify` | 1 |
| 4 | Target Setting | Goal, Initial Assessment | Goal | How much must be achieved, and by when | The client | `specify` | 1 |
| 5 | Process Design | Goal, Roles, Initial Assessment | Processes | How the work will be done | The client | `specify` | 2 |
| 6 | Vocabulary Unification | Initial Assessment, Processes | Glossary | The one name of each thing, and which are no longer used | The client | `specify` | 2 |
| 7 | Rule Formulation | Initial Assessment, Processes, Glossary | Rules | What always holds, and what happens when it does not | The client | `specify` | 2 |
| 8 | Entity Modeling | Processes, Glossary, Rules | Entities | What is kept, and the states it goes through | The client | `specify` | 2 |
| 9 | Brand Definition | Goal | Brand | How it is recognized and how it speaks | The client | `specify` | 2 |
| 10 | Design System Choice | Brand | Design System | Which library it starts from, and with which values of the brand | The team | `design` | 2 |
| 11 | Use Case Identification | Goal, Roles, Processes, Rules, Entities | Use Cases | What each person can do with the system | The client | `specify` | 2 |
| 12 | Module Proposal | Processes, Entities, Use Cases | Modules | Which areas there are, and what each owns | The team | `specify` | 2 |
| 13 | Navigation Design | Roles, Processes, Entities, Modules, Use Cases | Screens and Navigation | What each role opens, and how it gets there | The client, walking it | `specify` | 2 |
| 14 | Module Confirmation | Modules, Screens and Navigation | Modules | Whether the cut holds, and in which order they are built | The client | `specify` | 2 |
| 15 | Quality Specification | Goal, Roles, Processes | General Requirements | How well it must perform, and how that is measured | The client | `specify` | 3 |
| 16 | Component Design | Design System, General Requirements, Screens and Navigation | Design System | Which pieces every screen is built with | The team | `design` | 3 |
| 17 | Permission Assignment | Roles, Processes, Modules, Use Cases, Screens and Navigation | Permissions | Who may do what, and on which rows | The client | `specify` | 3 |
| 18 | System Design | Goal, Processes, General Requirements, Modules | System Structure | Which blocks there are, and how they connect | The team | `architect` | 3 |
| 19 | Environment Planning | Goal, General Requirements, System Structure | Environments | Which copies there are, where each runs, and how it recovers | The team | `architect` | 3 |
| 20 | Authentication Design | Roles, System Structure, Environments | Authentication | How each person gets in, through each access point | The team | `architect` | 3 |
| 21 | External System Identification | Processes, Use Cases, System Structure | Integrations | Who it must connect with, and whether there is access yet | The client and the team | `specify` | 3 |
| 22 | Functional Specification | Processes, Rules, Entities, General Requirements, Design System, Modules, Use Cases, Screens and Navigation, Permissions | PRD | What the system does for each purpose, and how it is proved | The client | `specify` | Each module |
| 23 | Storage Design | Entities, Permissions, Environments, PRD | Data | Whose each row is, and what protects it | The team | `architect` | Each module |
| 24 | Seed Data Preparation | Initial Assessment, Entities, Data | Seed Data | What is brought in, how it is transformed, and who validates it | The client | `architect` | Each module |
| 25 | Operation Definition | Entities, Permissions, Authentication, PRD, Data, Environments, Integrations | Integrations | What goes in and out, and what happens when it fails | The team | `architect` | Each module |

**No circles**: each uses only what an earlier one completed. Two items need each other, and are completed twice: the *Goal*
gets its targets after the *Initial Assessment*, and the *Modules* are confirmed after walking the *Screens and Navigation*.

## Two kinds of relation

| Relation | Means | When the origin changes |
|---|---|---|
| **Source** | It is in *Uses* above | What uses it is left [to review](development.md#propagation) |
| **Reference** | It is only named or linked | Nothing, unless the link breaks |

## The three deliveries [#deliveries]

A new project is defined in three deliveries, each accepted or sent back by the client. A step that unlocks nothing is no delivery.

| # | Delivery | Asks before it | Accepting it unlocks |
|---|---|---|---|
| 1 | **Business Summary** | What it is for, who works there, how they do it today and what hurts | The mockup |
| 2 | **Mockup** | How they want to work, what is kept, what each person opens and the brand, all at its minimum | The rest of the definition |
| 3 | **Full Definition** | Qualities, permissions, outside systems and architecture | The first module |

| Rule | Why |
|---|---|
| Each question fills a field, and says who answers it and for which delivery | One that serves no delivery is dropped, or computed |
| An item is completed in several passes: at first, only what the delivery needs | Asking it all at once tires the client and delays what they can see |
| What could stop the project is asked before the mockup: a law, a budget, a system nobody has access to | Found later, it undoes the work |
| Accepting the mockup does not approve what it does not show: rules, permissions and calculations are confirmed in the third | The client approves what they saw |
| A function answers, not always "the client": who decides for the business, who does the work, who decides the technology | In a team's own product, the team answers the same questions |
| The industry is a source, not a delivery: its words and rules are researched before the first conversation | It unlocks nothing by itself |

The five stages of [`DEC-31`](../../decisions/DEC-31-client-stages.md) still read, and `pedd view stages` still draws them, until a project
has been defined with these three.
