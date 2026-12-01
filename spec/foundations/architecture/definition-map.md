---
title: The map of a definition
description: ARCH-24 · Every level of a product's definition, from the business to the data model, in order — what each is, the question it answers, where it lives and who writes it
owner: Kevin
version: "1.7"
updated: "2026-11-30"
---

# ARCH-24 · The map of a definition

A product is defined from the business down to the code, each level as the industry defines it
([`MKT-16`](../market/analysis-order.md), [`RULE-29`](../rules/writing.md#rule-29)). **When** each is
written is [`RULE-30`](../rules/definition.md#rule-30); **who answers** each item,
[`ARCH-18`](definition.md). The order is the common one; it is iterative, and a product with no
organization to change starts at level 8.

| # | Level: what it is | Answers | Lives in | Written by · stage | Feeds |
|---|---|---|---|---|---|
| 1 | **Business context**: the goal, the audience, the north star, and what is left out | Why it exists, for whom, and how far it goes | `foundations/business/`, `BIZ-nn` | Client, with the product engineer · `map`, `specify` | Everything below |
| 2 | **Organization**: roles, how many, who reports to whom | Who works there | `Business Map`, `People` | Product engineer, confirmed by the client · `map` | Roles & Permissions |
| 3 | **Business use cases**: what the business does that yields a result of value to a business actor; `core` (for an outside actor), `supporting`, `management` (for itself); `«include»` what one always runs, `«extend»` what one adds on a condition | What the business does, and for whom | `Business Map`, `Business use cases`, `BUC-nn` | Same | The processes that realize each |
| 4 | **Business processes**: the work that realizes a business use case, start to end | How it is done | `Business Map`, `Processes`, `PRC-nn` | Same; each confirmed by the role that runs it | Activities, the to-be |
| 5 | **Activities**: the steps of a process, by role and tool, and the entity each leaves in a state; drawn as RUP draws a business use case: an overview of its processes, then one diagram per process with a partition per role ([`MKT-14`](../market/modeling-standards.md#activity-diagram-uml)) | Who does each step, with what, and what it changes | `### PRC-nn`, `Step` · `Role` · `Does` · `Tool` · `Object` | Same | The `activity` view; system use cases |
| 6 | **Business entities**: the things processes handle, with their states | What it works with | `Domain Model`, `ENT-nn` | Derived from the map · `map`, `specify` | Every PRD, the data model |
| 7 | **Business rules and glossary**: what always holds, from a law, a regulator, a contract or a policy; one name per thing, the industry's first | What must be true; what each word means | `Business Map`, `Rules and regulations`, then `rules/` (`RULE-nn`), `DEC-nn`; `Glossary`, linking the [industry glossary](../../../industries/README.md) | Product engineer from the sources and the web; client decides, `specify` writes | PRDs, screens |
| 8 | **To-be and modules**: each process marked `kept` · `changed` · `taken`, the module that takes it, the later modules too. The modules are proposed, not asked: each process crossed with the entities it creates, reads, updates or deletes, a module being the steps that create and keep the same entities, as information engineering's affinity analysis and domain-driven design's bounded contexts cut them; first the module that creates what the others use, then what hurts most | What the system will change, in what order | `Business Map` to-be, `Modules` with the entities each owns, and `Order`; its user stories per module, `stories.md` (`US-nn`); modules index (`unmapped`) | Product engineer, approved by the client · `map` | The roadmap; one PRD per module |
| 9 | **System architecture**: the system in context and its containers, as C4 draws them (front end, back end and API, database, sign-in, outside services, environments), how roles and permissions are stored and enforced (a roles table, its permissions, the database filtering what each role sees), how the running system is migrated to, and the qualities it must have (`Quality Standards`, `NFR-SYS-nn`); one `ADR` per decision | How it is built, and how each piece of data is protected | `foundations/architecture/`, `ADR-nn`; the `context` view | Product engineer, approved by the client · `architect` | Every PRD; the data model |
| 10 | **System use cases**: a PRD's flows, `F<n>`, with `«include»` and `«extend»` | What a user does with the system, step by step | `modules/<m>/prd.md`, `Flows` | Client and `specify`, one module at a time | Requirements, criteria |
| 11 | **Requirements**: what the system shall do, in EARS | What exactly it must do | PRD, `FR-<MOD>-nn` · `NFR-<MOD>-nn` | `specify` | Tests, traceability |
| 12 | **Acceptance criteria**: Given · When · Then | How we know it works | PRD, `FR-…-nn.ACn` | Proposed, confirmed by the client · `specify`, `plan` | Tests written red |
| 13 | **The rest of a PRD**: permissions, states touched, contracts, screens and copy, test data, variations | Who may, what it returns, what it shows | PRD sections ([modules](../../modules/README.md)) | `specify`, `design` | Build |
| 14 | **Data model**: tables, keys, policies | How it is stored | The schema in the code, named by `views.data-model` and drawn by the `data-model` view ([`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md)); its decisions in `ADR-nn` | `architect` | Build |

## What is what

| Question | Answer |
|---|---|
| Is a PRD a system use case? | **A PRD's flows are its system use cases.** A PRD holds more: frame, metric, appetite and out of scope, requirements, permissions, states, contracts, screens and copy, criteria, test data, variations |
| Is internal work a business use case? | When it is a whole thing the business does for itself, yes: a `supporting` one (*keep the stock and the catalog*) or a `management` one (*know how much was earned*) |
| And a smaller piece of internal work? | A step of a process when it is part of one (*adjust a count*); a system use case when the system does it (*see the day's result*) |
| Where does a business use case become software? | Each step the to-be gives to a module becomes part of a flow of that module's PRD |
