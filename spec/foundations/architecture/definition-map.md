---
title: The map of a definition
description: ARCH-24 · Every level of a product's definition, from the business to the data model, in order — what each is, the question it answers, where it lives and who writes it; and when a process or a flow gets a diagram
owner: Kevin
version: "2.3"
updated: "2026-12-06"
---

# ARCH-24 · The map of a definition

A product is defined from the business down to the code, each level as the industry defines it
([`MKT-16`](../market/analysis-order.md), [`RULE-29`](../rules/writing.md#rule-29)). **When** each is
written is [`RULE-30`](../rules/definition.md#rule-30); **who answers** each item,
[`ARCH-18`](definition.md). The order is the common one; it is iterative, and a product with no
organization to change starts at level 7, after its brand. **A level stays when someone reads it to decide or a check
uses it** ([`DEC-46`](../../decisions/DEC-46-lean-definition.md)).

| # | Level: what it is | Answers | Lives in | Written by · stage | Feeds |
|---|---|---|---|---|---|
| 1 | **Business context**: the goal, the audience, the north star, and what is left out | Why it exists, for whom, and how far it goes | `foundations/business/`, `BIZ-nn` | Client, with the product engineer · `specify` | Everything below |
| 2 | **Brand**, when the product has screens: the identity (logo, personality, the direction chosen among two or three), then the design system built from it (tokens, type, themes, the first components) and the voice; or postponed on purpose, marked `pending` ([`DEC-52`](../../decisions/DEC-52-brand-before-prds.md)) | How it looks and how it speaks | `foundations/brand/` (what was decided and why), `Voice & Tone`; in code, the tokens, `packages/ui/DESIGN.md` and the stories | The client decides; the product engineer builds it · `specify` asks, `/design-brand` builds | Every screen, the copy |
| 3 | **Business processes**: the work the business does, start to end, and the roles that run it | How it is done, and by whom | `Business Map`, `Processes`, `PRC-nn` | Product engineer; each confirmed by the role that runs it · `specify --business` | Activities, the to-be, `Roles & Permissions` |
| 4 | **Activities**: the steps of a process, by role and tool, the entity each leaves in a state, and the alternates that branch, loop back or run in parallel; **drawn only when** [below](#when-a-diagram-is-drawn) says so ([`MKT-14`](../market/modeling-standards.md#activity-diagram-uml)) | Who does each step, with what, and what it changes | `### PRC-nn`, `Step` · `Role` · `Does` · `Tool` · `Object`; alternates `Flow` · `From` · `If` · `What changes` · `Ends in` | Same | The `activity` view; the flows |
| 5 | **Business entities**: the things processes handle, with their states and transitions | What it works with, and how each thing moves | `Domain Model`, `ENT-nn` | Derived from the map · `specify` | Every PRD, the data model |
| 6 | **Business rules and glossary**: what always holds, from a law, a regulator, a contract or a policy; one name per thing, the industry's first | What must be true; what each word means | `Business Map`, `Rules and regulations`, then `rules/` (`RULE-nn`), `DEC-nn`; `Glossary`, linking the [industry glossary](../../../industries/README.md) | Product engineer from the sources and the web; client decides, `specify` writes | PRDs, screens |
| 7 | **To-be, screen map and modules**: each process marked `kept` · `changed` · `taken`; then the **screen map**: section → screen → module → tabs → permission, and where each role lands, each role's day walked through it, clicked by the client on a prototype ([`ARCH-30`](screens.md), [`DEC-54`](../../decisions/DEC-54-screen-map-before-prds.md)). Modules are proposed from it, not asked: **one screen, one module; one tab, one PRD**; the entities each creates and keeps decide what it owns; a concept two modules use is a module of its own ([`RULE-54`](../rules/definition.md#rule-54) to [`RULE-57`](../rules/definition.md#rule-57)); first the module that creates what the others use, then what hurts most | What the system will change, where each user finds it, in what order | `Business Map` to-be; `foundations/architecture/screen-map.md`; `Modules` with the entities each owns, and `Order`; `stories.md` (`US-nn`); modules index (`unmapped`) | Product engineer, approved by the client on the prototype · `specify` | The roadmap; one PRD per tab; `pedd check` (`screens`) |
| 8 | **System architecture**: the system in context and its containers, as C4 draws them, how roles and permissions are stored and enforced, how the running system is migrated to, and the qualities it must have (`Quality Standards`, `NFR-SYS-nn`); one `ADR` per choice with real options | How it is built, and how each piece of data is protected | `foundations/architecture/`, `ADR-nn`; the `context` view | Product engineer, approved by the team · `architect` | Every PRD; the data model |
| 9 | **Flows**: a PRD's system use cases, `F<n>`, as steps tables; a **sequence diagram** in the flows [below](#when-a-diagram-is-drawn) says | What a user does with the system, and in what order the parts talk | `modules/<m>/prd.md`, `Flows`; `#### Sequence` | Client and `specify`, one module at a time | Requirements, criteria |
| 10 | **Functional requirements**: what the system shall do | What exactly it must do | PRD, `FR-<MOD>-nn` | `specify` | Criteria, tests |
| 11 | **Non-functional requirements**: a quality of this module, with its number and its check | How fast, how safe, how available, how audited | PRD, `NFR-<MOD>-nn`; system-wide ones in `Quality Standards`, `NFR-SYS-nn` | `specify` | Tests, monitors, fitness functions |
| 12 | **Acceptance criteria**: Given · When · Then | How we know it works | PRD, `FR-…-nn.ACn` · `NFR-…-nn.ACn` | Proposed, confirmed by the client · `specify` | Tests written red in `build` |
| 13 | **The rest of a PRD**: permissions; contracts when there is an API; variations when there is a flag or plan | Who may, what it returns, where it differs | PRD sections ([modules](../../modules/README.md)) | `specify` | Build |
| 14 | **Data model**: tables, keys, policies | How it is stored | The schema in the code, drawn by the `data-model` view ([`DEC-39`](../../decisions/DEC-39-data-model-read-from-schema.md)); its decisions in `ADR-nn` | `architect`, `build` | Build |

## When a diagram is drawn [#when-a-diagram-is-drawn]

A diagram is drawn where it shows what a table hides. **Any one test is enough.**

| Diagram | Drawn for a… | Tests | Otherwise |
|---|---|---|---|
| Activity | Process (`PRC-nn`) | Two roles or more, with work handed from one to another · a decision, a loop back or a parallel path · two entities or more changing state · money, or regulated work · the people who run it disagree on how | The steps table alone |
| Sequence | Flow (`F<n>`) | Three technical parties or more (front end, back end, an outside service) · anything asynchronous: a callback, a queue, a scheduled job, a retry · a failure halfway that must be undone or retried · auth or a signature between systems | The steps table alone; a flow against the product's own database never needs one |

The activity is generated from the steps table; a sequence is written by hand, in Mermaid, under the
flow (`#### Sequence`) or in the `ADR` of the integration. `architect` proposes it when a flow meets a
test and draws it with the person; `pedd check` warns on a flow that names an outside service or something
asynchronous and has none ([`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md)).

## What is what

| Question | Answer |
|---|---|
| Is a PRD a system use case? | **A PRD's flows are its system use cases.** A PRD holds more: frame, requirements, criteria, permissions, contracts, variations |
| Where does a process become software? | Each step the to-be gives to a module becomes part of a flow of that module's PRD |
| Where do the roles come from? | From the processes' `Roles`, into `Roles & Permissions`; no organization chart |
