---
title: The map of a definition
description: ARCH-24 · The 19 items and 2 records a product is defined with, in four parts; the six questions each item answers, the level of each answer, and when something is an item
owner: Kevin
version: "3.9"
updated: "2026-12-23"
---

# ARCH-24 · The map of a definition

A product is defined with **19 items in four parts, and 2 records** ([`DEC-57`](../../decisions/DEC-57-items-and-records.md), [`DEC-59`](../../decisions/DEC-59-use-cases.md)).
An **item** stays alive: a later development may change it. A **record** is dated and never changes; it may not apply,
said with its reason. This is the one list of what a project holds: the minimum to define
([`ARCH-18`](definition.md)) and the client's stages ([`DEC-31`](../../decisions/DEC-31-client-stages.md)) are
read from it. Each item has a page: what it is, what it needs first and when it is done. **Where it lives today** is
where it is written now; nothing has moved.

## The items [#the-items]

| # | Item | Part | Answers | Lives in today |
|---|---|---|---|---|
| 1 | [Goal](items/goal.md) | Business | Why it exists, for whom, how far it goes and what it must achieve | `foundations/business/` (`Business Context`, `BIZ-nn`), its objectives as `OBJ-nn` |
| 2 | [Roles](items/roles.md) | Business | Which functions there are, and what each answers for | `Roles & Permissions`, its `Roles` table |
| 3 | [Processes](items/processes.md) | Business | How the work is done, by whom, and with what result | `foundations/business-map/processes.md` (`PRC-nn`) |
| 4 | [Glossary](items/glossary.md) | Domain | What each thing is called, on screen and in code | `foundations/glossary.md` |
| 5 | [Rules](items/rules.md) | Domain | What always holds, and what happens when it does not | `foundations/rules/` (`RULE-nn`) |
| 6 | [Entities](items/entities.md) | Domain | What is kept, and the states each thing goes through | `foundations/domain/` (`ENT-nn`, `Domain Model`) |
| 7 | [General Requirements](items/general-requirements.md) | Product | How well it must perform, and how that is measured | `Quality Standards` (`NFR-SYS-nn`) |
| 8 | [Brand](items/brand.md) | Product | How it is recognized and how it speaks | `foundations/brand/` (`Brand Guidelines`), `Voice & Tone` |
| 9 | [Design System](items/design-system.md) | Product | Which pieces every screen is built with | `Brand System`; in code, `packages/ui` and its stories |
| 10 | [Use Cases](items/use-cases.md) | Product | What each person can do with the system, from start to end | `foundations/use-cases.md` (`UC-nn`); each PRD's flows |
| 11 | [Modules](items/modules.md) | Product | Which areas there are, and what each owns | The module index, `modules/README.md` ([`ENT-21`](../domain/module.md)) |
| 12 | [Screens and Navigation](items/screens-and-navigation.md) | Product | What each role opens, and how it gets there | `foundations/architecture/screen-map.md` ([`ARCH-30`](screens.md)) |
| 13 | [Permissions](items/permissions.md) | Product | Who may do what, on which rows | `Roles & Permissions`, its `Permissions` table. A PRD written before may hold a copy, which `pedd check` warns of |
| 14 | [PRD](items/prd.md) | Product | What the system does for each purpose, and how it is proved | `modules/<module>/prd.md` |
| 15 | [System Structure](items/system.md) | Architecture | Which blocks there are, and how they connect | `foundations/architecture/`, `Architecture Rules`, `ADR-nn` |
| 16 | [Environments](items/environments.md) | Architecture | Which copies there are, where each runs, and how it recovers | `Delivery Pipeline` |
| 17 | [Authentication](items/authentication.md) | Architecture | How each person gets in, through each access point | `Security Policy` |
| 18 | [Data](items/data.md) | Architecture | Whose each row is, and what protects it | The schema in the code ([`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md)); the `Tables` table of `Security Policy` |
| 19 | [Integrations](items/integrations.md) | Architecture | Who it connects with, and what is exchanged | `Integrations` (`INT-nn`) |

| Record | Part | Holds | Lives in today |
|---|---|---|---|
| [Initial Assessment](items/initial-assessment.md) | Business | How the work was done before the project: its processes, tools, pains and starting values | `foundations/business-map/initial-assessment.md` |
| [Seed Data](items/seed-data.md) | Architecture | What is brought in from before, how it is transformed, and who validates it | Nowhere yet |

The order in which items are filled comes from what each needs first, read from the [derivations](derivations.md): an item opens when its sources hold
their minimum, closes when it meets its criterion and someone confirms it, and reopens when a source changes. **`pedd check` warns, and
never fails, when an item is written and one it needs first is not** (`items`): an older project still reads. It cannot
tell a design system, a schema, a sign-in or an environment that lives only in the code, nor whether a record applies,
so it says nothing of those. **What the goal, the roles and the processes say is checked too** (`business`): a contradiction
fails, what is missing warns ([`DEC-58`](../../decisions/DEC-58-goal-roles-processes.md)). A project whose files are still `as-is.md`
and `to-be.md` reads the same, and is asked for nothing new.

## Which part [#which-part]

Asked in order; the first answer that fits decides.

| # | Question | Answer | Part |
|---|---|---|---|
| 1 | Does it speak of the client's business, today or to come, and not of what the system does? | Yes, and says what for, who, or how the client works | **Business** |
| | | Yes, and says what a thing is, or what must hold | **Domain** |
| 2 | Would it stay the same if rebuilt with another technology? | Yes | **Product** |
| | | No | **Architecture** |

The client confirms Business, Domain and Product; the team confirms Architecture, which [opens last](checklist.md#architecture).

## When something is an item [#when-something-is-an-item]

It meets all six; failing one makes it something else.

| # | Criterion | Checked by | Otherwise it is |
|---|---|---|---|
| 1 | It answers a question of its own | The question fits in one sentence, and no other item answers it | Part of another item |
| 2 | It serves a decision of its own | The decision can be named | Information to drop |
| 3 | It has elements of its own | They can be listed and counted | A field of an element |
| 4 | It keeps what cannot be computed from the others | Deleting it loses information | A view |
| 5 | It applies to any project | It can be filled, or marked *not applicable* with its reason | An element of that project |
| 6 | It stays alive | A later development may change it | A record, dated |

Two moments of the same thing are two versions of one item, not two items. A piece of data lives in the item
where it is **decided**; the others link to it ([`RULE-01`](../rules/writing.md#rule-01)).

## The six questions [#the-six-questions]

Every item answers six. Used, an item goes from *Source* to *View*; designed, it starts from *Decision* and
*Standard*: without the shape to reach, there is no saying how to transform.

| Question | What is written | A good answer |
|---|---|---|
| **Decision** | What is decided with this item, and who decides | Names who decides, and its answer can change what is done |
| **Source** | Where its data comes from, by which method, and who answers: a person, a document, other items or the code | Two people following the method reach the same data; each piece says its origin, and what was said is kept apart from what was assumed |
| **Transformation** | The steps that turn that data into elements | Every piece ends in an element, discarded with its reason, or pending; no element appears without data behind it |
| **Standard** | The criteria and fields each element must meet | Each criterion is answered yes or no; two people write the same element with the same fields; it says the minimum, what calls for more, that no element contradicts another, and who confirmed each |
| **View** | How it is shown, to decide | One decides without opening another document; it shows what is missing too; it is drawn from the data, never by hand |
| **Freshness** | Which fact makes it stale, and who checks it | Names the fact, who checks it and when; tells the current version from the planned one, each naming the development that made it |

### Levels [#levels]

Each answer has one. **The v1.0 target:** every answer at 2, and at 3 those a check can control without a person.

| Level | Name | Means |
|---|---|---|
| 0 | `unanswered` | Not written |
| 1 | `answered` | Written, but does not meet *a good answer* |
| 2 | `verifiable` | Meets it, proved with a real project |
| 3 | `controlled` | Besides, `pedd check` or `verify` controls it alone |

## What a PRD holds [#what-a-prd-holds]

| Piece | What it is | Written as |
|---|---|---|
| Flows | Its system use cases, as steps tables; a sequence where [below](#when-a-diagram-is-drawn) says | `F<n>`, `#### Sequence` |
| Functional requirements | What the system shall do | `FR-<MOD>-nn` |
| Non-functional requirements | A quality of this module, with its number and its check; system-wide ones are *General Requirements* | `NFR-<MOD>-nn` |
| Acceptance criteria | Given · When · Then | `FR-…-nn.ACn` · `NFR-…-nn.ACn` |
| The rest | Its actions, with no roles; contracts when there is an API; variations when there is a flag or plan | PRD sections ([modules](../../modules/README.md)) |

## When a diagram is drawn [#when-a-diagram-is-drawn]

A diagram is drawn where it shows what a table hides. **Any one test is enough.**

| Diagram | Drawn for a… | Tests | Otherwise |
|---|---|---|---|
| Activity | Process (`PRC-nn`) | Two roles or more, with work handed from one to another · a decision, a loop back or a parallel path · two entities or more changing state · money, or regulated work · the people who run it disagree on how | The steps table alone |
| Sequence | Flow (`F<n>`) | One yes to [the four questions](#sequence-questions) | The steps table alone |

The activity is generated from the steps table; a sequence is written by hand, in Mermaid, under the
flow (`#### Sequence`) or in the `ADR` of the integration. `architect` proposes it when a flow meets a
test and draws it with the person; `pedd check` warns on a flow that names an outside service or something
asynchronous and has none ([`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md)).

### The four questions of a sequence [#sequence-questions]

| # | Question | A yes | A no |
|---|---|---|---|
| 1 | Does anything take part besides the screen, the back end and the database? | Issuing the invoice | Saving a client |
| 2 | Does anything run without a person waiting for the answer? | A queue, a scheduled job, a notice | Looking up an order |
| 3 | Can it be left halfway: saved in two moments or places not confirmed together? | Reserving now and charging later | An order and its lines, in one operation |
| 4 | Does it use up something limited that others use too? | Credits, a time slot, the last unit | Changing a phone number |

A control of our own back end does not count in 1, nor what every request crosses, such as checking the session: that is drawn once, in
[Authentication](items/authentication.md). `specify` answers them as it writes the flow; `architect` draws it; `verify` compares it with the
code. A sequence says, per message, its credential, how long it waits, what happens if it fails or repeats, how it is undone, and from
which step it no longer can be ([`DEC-68`](../../decisions/DEC-68-domain-and-architecture-items.md)).

## Where a datum goes [#where-a-datum-goes]

A datum lives in the item where it is **decided**; the others link to it ([`DEC-69`](../../decisions/DEC-69-one-place-per-datum.md)). `pedd check` warns of what sits
in the wrong place (`repeated`), never fails. The cases that are mistaken most:

| Case | Lives in | Not in |
|---|---|---|
| Who may do an action, and on which rows | [Permissions](items/permissions.md): its matrix, the only one | A PRD, which names its actions; a transition, which names what fires it |
| A condition on the data that stops an action: *a member who owes two fees cannot book* | [Rules](items/rules.md), a `policy` with its `If broken` | Permissions, which says who may book at all; the PRD, whose exception links the rule |
| A state a thing goes through: *suspended* | [Entities](items/entities.md), its `States` | Rules, which may name it |
| Whose a row is | [Data](items/data.md), the table's owner | Permissions, which says how far a role reaches over those owners (`own`, `own unit`) |
| How people sign in, through each access point | [Authentication](items/authentication.md) | Permissions |
| What the business does, with or without the system | [Processes](items/processes.md) | Use Cases, which name what a person does with the system; a PRD's flow, which writes one use case step by step |
| An outside system, as a block | [System Structure](items/system.md) | Integrations, which holds each operation exchanged with it |
| How the work was done before, with its spreadsheets | [Initial Assessment](items/initial-assessment.md) | Seed Data, which holds the rows brought in from them |
| The brand's colors and type | [Brand](items/brand.md) | The Design System, which turns them into the values its pieces use |
| How a date or an amount is shown | [Design System](items/design-system.md#the-form), its `Formats` | Rules |
| What a module is: the use cases on the same entities | [Modules](items/modules.md) ([`RULE-54`](../rules/definition.md#rule-54)) | Screens and Navigation, where each screen names its module |
| What a term means, when it has its own page | That page; the [Glossary](items/glossary.md) keeps one line and the link | — |

## What is what

| Question | Answer |
|---|---|
| Is a PRD a system use case? | **A PRD's flows are its system use cases**, named in [Use Cases](items/use-cases.md) before it is written. A PRD holds more: frame, requirements, criteria, permissions, contracts, variations |
| Where does a process become software? | Each step a process gives to a module becomes part of a flow of that module's PRD; the PRD links to the process and does not repeat it |
| Where do the roles come from? | From the processes, into *Roles*; no organization chart |
