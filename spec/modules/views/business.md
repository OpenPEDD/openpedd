---undefined`deprecate`deprecate`deprecate`deprecate`deprecate`deprecated` ||||||
title: The business's views
description: pedd view — the glossary, each process in swimlanes, each integration's sequence, and where the work with the client stands
owner: Kevin
version: "1.12"
updated: "2026-12-03"
status: draft
---

# The business's views

## Frame

The [ten views](prd.md#the-views) show how the spec is built. A business owner, a product engineer and a
new member also ask **what each word means, who reports to whom, how a process runs, who uses
what, and where the work with the client stands**. Five more views answer from what the spec already holds, drawn by the same reader
([`ARCH-22`](../../foundations/architecture/views.md)) and drawn as the industry defines each diagram ([`RULE-29`](../../foundations/rules/writing.md#rule-29)) and laid out as
[`MKT-12`](../../foundations/market/view-generation.md#the-businesss-diagrams) found. It ends with the whole
business readable from the spec, in `pedd view` and in OpenPEDD Cloud.

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Products with a `Business Map` that open `org` or `activity` in their first week | Not measured | Half | 2027-03-01 | Cloud's view opens, per product |

## Appetite and out of scope

One week of `build`. Out of scope: drawing or editing a diagram by hand; BPMN beyond lanes and steps; a
person's name in the chart: the business map holds roles ([map](../map/prd.md#business-mode)).

## The views

| `kind` | Shows | Fed by | Loose when |
|---|---|---|---|
| `glossary` | A business glossary ([`MKT-15`](../../foundations/market/business-models.md#business-glossary)): each term with its definition, its translations, and a link to where it is defined, in the spec or in an industry glossary ([`DEC-30`](../../decisions/DEC-30-discovery-before-prds.md)); names no longer used as its synonyms | The `Glossary` | A name whose `Defined in` points to a file of the spec that does not exist |
| `activity` | A UML activity diagram per process ([`MKT-14`](../../foundations/market/modeling-standards.md#activity-diagram-uml)): **one initial node**, at `Starts with`; each step an action in its role's partition, its tool beside it, and an object node `Name [state]` for each entity its `Object` names, joined by an object flow; a decision where an alternate leaves, each branch with its guard (`If`) and `[else]` on the main path; an alternate returning to the step its `Ends in` names; steps `3a` · `3b` between a fork and a join; **one final node per way it ends**. | Each process's steps (`### PRC-nn`, `Step` · `Role` · `Does` · `Tool`) and its alternates (`Flow` · `From` · `What changes` · `Ends in`) | A step whose role is not in the process's `Roles`; an alternate from a missing step; an `Object` naming a missing entity or state |
| `sequence` | A UML sequence diagram per `#### Sequence` block in Mermaid under a PRD's flow or in an ADR, where [the map of a definition](../../foundations/architecture/definition-map.md#when-a-diagram-is-drawn) asks for one: a lifeline per participant, each message in order, solid for a call, dashed for a reply, open for an asynchronous one, and a frame per `alt` · `opt` · `loop` · `par` | The PRDs' and ADRs' `#### Sequence` blocks | A `Sequence` heading with no `sequenceDiagram` under it |
| `stages` | The five stages of the work with a client ([`DEC-31`](../../decisions/DEC-31-client-stages.md)), in order: each with its state (`not started` · `in progress` · `done` · `approved`), each piece present or missing with its file, or where it goes when it has none, what it delivers, who approves it, and what is next; the first stage not finished is the current one | The `Glossary`, the `Business Map`, the entities, `foundations/business/` and its `stages.md`, `Roles & Permissions`, the modules index, the roadmap, and each module's status | An approval in `stages.md` of a stage that does not exist |

## Flows

### F4 · See the business

| Step | Role | Does |
|---|---|---|
| 1 | Team | Runs `pedd view`, or opens a product's views in the Cloud |
| 2 | — | The reader builds the four views beside the ten ([`FR-VEW-01`](prd.md#requirements)) |
| 3 | Team | Picks one; clicking a node opens its item as written ([`FR-VEW-05`](prd.md#requirements)) |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · No `Business Map` | F4.2 | `org` and `activity` show empty, naming `/map --business` | The other views built |
| Alternate · A process with no steps | F4.2 | Its activity shows the process alone, marked as having no steps | The rest drawn |

### F5 · See where a client stands

| Step | Role | Does |
|---|---|---|
| 1 | Team | Runs `pedd view stages`, or the client opens their product in the Cloud |
| 2 | — | The reader reads each stage's pieces from the spec and its approvals ([`FR-VEW-25`](#requirements)) |
| 3 | Team | Does what is next on the current stage; the client approves a stage when it is done |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-VEW-13` | The system shall build the `glossary` view from the `Glossary`'s tables, each name linked to its `Defined in` | A word means one thing, and anyone finds where | Team | `AC1` | F4 | `draft` |
| `FR-VEW-14` | The system shall build the `org` view from `People`'s `Reports to`, as a tree, the as-is and the to-be side by side; a role that answers to two (`A · B`) hangs from the first and also reports to the second, a dotted line | Who answers to whom, and what the system changes in it | Team | `AC1` · `AC2` | F4 | `draft` |
| `FR-VEW-15` | The system shall build one `activity` diagram per process, as UML draws it: a lane per role; a decision where an alternate leaves, each branch with its guard from `If` and `[else]` on the main path; an alternate whose `Ends in` names a step returning to it; steps `3a` · `3b` between a fork and a join | How a process runs, where it branches and where work goes back, without drawing it | Team | `AC1` · `AC2` | F4 | `draft` |
| `FR-VEW-16` | The system shall build the `use-cases` view with roles as actors, modules as boundaries and flows as use cases | Who uses what, across every PRD | Team | `AC1` | F4 | `draft` |
| `FR-VEW-21` | When the as-is lists business use cases, the system shall draw them in `use-cases` inside the business's boundary with their business actors, and in `business` each with the processes that realize it | What the business does, for whom, and by which processes, before any system use case | Team | `AC1` | F4 | `draft` |
| `FR-VEW-22` | The system shall draw, in each process's activity, an object node per entity a step's `Object` names, in its state | A process shows what it changes, and a business use case how its processes chain, as RUP draws a business use-case realization | Team | `AC1` | F4 | `draft` |
| `FR-VEW-23` | When a business use case lists `Includes` or `Extends`, or a step of a process of it alone names a process of another business use case alone, the system shall draw in `use-cases` an `«include»` from it to the one it runs and an `«extend»` from the extension to its base, labelled with its condition as UML writes it, `[<condition>]` | Who does what, and what each piece of the business always or sometimes runs, from the map alone, before any PRD ([`DEC-30`](../../decisions/DEC-30-discovery-before-prds.md)) | Team | `AC1` | F4 | `draft` |
| `FR-VEW-24` | When a name's `Defined in` links to a web address, the system shall take it as defined there and keep the link | A project's terms are defined once, in its industry's glossary ([`DEC-30`](../../decisions/DEC-30-discovery-before-prds.md)) | Team | `AC1` | F4 | `draft` |
| `FR-VEW-25` | The system shall build the `stages` view from the spec: per stage its state, its pieces with their files, what it delivers, who approves it, and what is next; stages 1 and 2 approved by a row of `foundations/business/stages.md`, stages 3 and 4 by each module's status | The client and the team see the same roadmap, and nobody ticks it by hand ([`DEC-31`](../../decisions/DEC-31-client-stages.md)) | Team · Client | `AC1` · `AC2` | F5 | `draft` |
| `FR-VEW-26` | The system shall carry in `views.json` each Glossary name with its label per locale column, and a viewer shall show every name of a view (entity, state, field, role) by its label in the reader's locale, the name when it has none; `pedd view` opens in `--locale`, else the prose's `language`, and offers the other locales | A client reads the diagrams in their language while the spec and the code keep one name ([`DEC-33`](../../decisions/DEC-33-names-per-locale.md)) | Team · Client | `AC1` · `AC2` | F4 | `draft` |
| `FR-VEW-27` | When a workspace declares a locale other than `en`, the system shall take as [loose](prd.md#loose-items), in `glossary`, each name with no label in it, each table with no column for it, and each name cell of several names with another count of labels | A name without its label reads in English in a client's diagram; `specify` writes it in the change that adds the name, and the check catches the one it missed ([`DEC-33`](../../decisions/DEC-33-names-per-locale.md)) | Team | `AC1` | F4 | `draft` |
| `FR-VEW-28` | The system shall build the `rules` view: each rule of the as-is and each `RULE-nn` of the product, with its source and the processes and entities it governs | What always holds, beside what it constrains, before it is a requirement | Team · Client | `AC1` | F4 | `draft` |
| `FR-VEW-29` | The system shall build the `stories` view: each module of `stories.md` with its stories in order, each with role, goal, benefit, the client's words and source | The client's asks, in their words, by module | Team · Client | `AC1` | F4 | `draft` |
| `FR-VEW-17` | When `--format mermaid` is given for these views, the system shall print `flowchart` lanes for `activity`, each `sequence` as it is written, and a table for `glossary` | The same export as every view ([`FR-VEW-08`](prd.md#requirements)) | Team | `AC1` | F4 | `draft` |
| `FR-VEW-38` | The system shall build one `sequence` diagram per `#### Sequence` block in Mermaid under a PRD's flow or in an ADR: its participants in order, its messages in order with their kind (call, reply, asynchronous) and the fragment each is in (`alt`, `opt`, `loop`, `par`); a `Sequence` heading with no diagram is loose | The order of calls and what happens when one fails is what breaks in an integration ([`ARCH-24`](../../foundations/architecture/definition-map.md#when-a-diagram-is-drawn)) | Team | `AC1` · `AC2` | F4 | `draft` |

## Permissions

| Action | Team |
|---|---|
| `pedd view` | yes |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-VEW-13.AC1` | A glossary with *Invoice*, defined in an entity | The `glossary` view opens | *Invoice* is listed with what it is, and clicking it opens the entity |
| `FR-VEW-14.AC1` | `People` with Seller and Product engineer reporting to Founder | The `org` view opens | A tree of Founder over both, Founder's span of control 2; a role only in the to-be is marked new |
| `FR-VEW-14.AC2` | Product engineer reporting to `Founder · Seller` | The `org` view opens | Under Founder, with a dotted line to Seller; Seller's span of control unchanged |
| `FR-VEW-15.AC1` | A process with three steps by two roles, and an alternate leaving from step 2 | Its activity opens | One initial node, two partitions, three actions in order, each tool beside its step, a decision after step 2, and two final nodes |
| `FR-VEW-15.AC2` | A process whose step 2 has an alternate *If the client declines*, ending in step 1, and steps `3a` · `3b` | Its activity opens | A decision after step 2 with `[the client declines]` to the alternate and `[else]` to step 3a's fork; the alternate returns to step 1; `3a` and `3b` side by side between a fork and a join |
| `FR-VEW-16.AC1` | Module `define` with flow `F1 · Start` whose step 1 is by `contributor`, and an alternate leaving from `F1.2` | The `use-cases` view opens | `contributor` associated with *Start*, inside the `define` boundary, and the alternate as an `«extend»` of *Start*; a step of *Start* that reads *runs `organizations F1`* draws an `«include»` from *Start* to *Sign in* |
| `FR-VEW-21.AC1` | An as-is with *Sell by the box* (`core`, actor *Market customer*, realized by *Sell*) and *Know the day's result* (`management`, no actor, realized by *Close the day*), and a process *Count the stock* in neither | `use-cases` and `business` open | *Market customer* outside the business boundary, associated with *Sell by the box*; both business use cases inside, each with its kind; in `business`, each linked to its process; *Count the stock* loose |
| `FR-VEW-22.AC1` | A process whose step 2 has `Object` *ENT-01 · draft*, in a business use case with that one process | Its activity and the overview open | *Job Post [draft]* joined to step 2 by an object flow; the overview's one macro activity links to the process's diagram; an `Object` naming a missing entity, or a state *Job Post* lacks, is loose |
| `FR-VEW-23.AC1` | *Sell by the box* includes *Weigh the box*; *Sell on credit* extends *Sell by the box* when the customer has an account; *Return a box* includes a business use case that does not exist | `use-cases` opens | An `«include»` from *Sell by the box* to *Weigh the box*; an `«extend»` from *Sell on credit* to *Sell by the box* labelled *when the customer has an account*; *Return a box* loose |
| `FR-VEW-24.AC1` | *Job post*, defined in an industry glossary on the web | The `glossary` view opens | *Job post* listed with its link, and not loose |
| `FR-VEW-25.AC1` | A product with its industry glossary linked and the as-is whole but for its documents, a row approving the diagnosis | `stages` opens | Industry `done`; Diagnosis `in progress`, *Documents in and out* missing and what is next naming it; the approval does not count until it is done |
| `FR-VEW-25.AC2` | Diagnosis and project approved, the PRD of *jobs* `specified` and of *billing* `draft` with its flows | `stages` opens | Specification `done` and current, *jobs* approved, and what is next is the client approving the PRD of *billing* |
| `FR-VEW-26.AC1` | A Glossary with `Job Post` (`es`: *Aviso*), `open` (`es`: *abierto*) and `Recruiter` with no `es` | The `states` view opens in Spanish | *Aviso* in the list, the state *abierto*, the transition by *Recruiter*; in English, the names as written, or each `en` label |
| `FR-VEW-26.AC2` | `language: es` in `workspace.yaml`, and the same Glossary | `pedd view states` | The page opens with *abierto*, a selector offers `en`; the state's detail shows `open` as written in the spec; `--locale en` and `--format mermaid` follow the same locale |
| `FR-VEW-27.AC1` | `locales: [en, es]`, *Recruiter* with no `es`, `` `open` · `closed` `` with only *abierto* | `pedd check` runs on a change that adds *Recruiter* | It fails on *Recruiter* and on the pair; with `locales: [en]`, nothing is loose |
| `FR-VEW-28.AC1` | *A post closes after 30 days*, from company policy, for *Post a job* and *Job Post*; a rule for a process that does not exist | `rules` opens | The rule with its source, linked to the process and the entity; the other loose |
| `FR-VEW-29.AC1` | *jobs* with two stories, the second naming a missing process; *payroll*, not in the to-be | `stories` opens | Both in order; the second story and *payroll* loose |
| `FR-VEW-17.AC1` | The `use-cases` view | `pedd view use-cases --format mermaid` | A `usecase-beta` diagram |
| `FR-VEW-38.AC1` | Flow `F2 · Pay` with a `#### Sequence`: the app calls the gateway, the gateway answers by webhook, inside `alt payment fails` a retry | The `sequence` view opens | Three lifelines in order, the call solid, the webhook asynchronous, the retry inside an `alt` frame |
| `FR-VEW-38.AC2` | A `#### Sequence` heading with no Mermaid block under it | `pedd check` runs | It fails, naming the flow |
