---
title: Team Role
description: ENT-24 · A role of the team that builds the product, named as the industry names it, with the stages it works in and the steps of a change it approves
owner: Kevin
version: "1.5"
updated: "2026-12-07"
---

# ENT-24 · Team Role

A team role is **a kind of work a person does in the team that builds the product**, named as the
industry names it ([`MKT-30`](../market/team-roles.md), [`RULE-29`](../rules/writing.md#rule-29)). It
says which stages that work happens in and which steps of a change it approves, so each approval asks the right person and
time is read by the work done. Without a `brand-designer`, the `product-designer` holds the brand. **A role is not a person**: one person holds one or more roles, and a
small team holds them all between two people ([`DEC-44`](../../decisions/DEC-44-team-roles.md)). The
roles of the product's own users are another thing: they live in `Roles & Permissions`
([`ENT-02`](foundation.md)).

**Kind:** strong · **Key:** `key`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `key` | text | Its name in the code: `product-designer` |
| `name` | text | Its name as the industry writes it, and the names it also goes by |
| `stages` | `ENT-10[]` | The stages its work happens in |
| `approves` | `definition` · `merge` | Which of a change's two approvals it gives, [the definition and the merge](../architecture/branches.md#the-pull-request-to-the-base); none for a role that reviews or owns without deciding |

Who holds each role is the workspace's `team` ([`ENT-16`](workspace.md)), by the person's GitHub
login and git email; a person is not an entity of OpenPEDD, only the `actor` of their events
([`ENT-23`](trace-event.md)).

## The roles [#the-roles]

| `key` | Name, also called | Does here | Stages | Approves | Owns |
|---|---|---|---|---|---|
| `product-engineer` | Product engineer | Defines and builds; the one person a small team can be | Every stage | Both | — |
| `product-manager` | Product manager, product owner | Decides what to build and why, and accepts it | `map` · `specify` · `accept` · `measure` | The definition · the merge | The `PRD`'s problem and scope; the metric |
| `user-researcher` | User researcher, UX researcher | Learns what the people who use the product do, with them, never from the client's word | `map` · `specify` · `design` · `measure` | — | Studies ([`ARCH-26`](../architecture/research.md)), `/design-research` |
| `brand-designer` | Brand designer; graphic designer, visual designer, art director, brand strategist | Makes the brand from the product's promise: its traits, logo, color, type and imagery, and the guidelines that say how each is used | `specify` · `design` · `publish` | — | The `Brand Guidelines`, `packages/brand`, `/brand` ([the brand](../../modules/design/brand.md)) |
| `product-designer` | Product designer; UX, interaction and UI designer are parts of it | Turns flows into screens in every state, and returns what the spec lacked as deltas | `specify` · `design` · `accept` | The merge, of a change with screens | The design stage ([design](../../modules/design/prd.md)), its inventory and variants |
| `content-designer` | Content designer, UX writer | Writes every word on screen and in the help, from the `Glossary` | `specify` · `design` · `publish` | — | The copy pass, `Voice & Tone`, the `Glossary`'s names |
| `design-engineer` | Design engineer, UX engineer, design technologist | Builds the mockup in code with the real components: every state reachable, the seam, the development menu, the writes, the motion, the interaction, the gestures, the phone's ergonomics, a screen that holds still and matches its design, drawers and navigation ([`RULE-34`](../rules/interface.md#rule-34) to [`RULE-53`](../rules/navigation.md#rule-53)) | `design` · `build` | — | The design branch's code ([design](../../modules/design/prd.md#procedure)) |
| `design-systems-engineer` | Design systems designer or engineer | Keeps the tokens, the components and their catalog, one of each | `design` · `build` · `verify` | — | `Brand System`, the catalog, `/design-brand`, `/design-catalog` |
| `frontend-engineer` | Frontend engineer, frontend developer | Plugs the screens into the backend through the seam, tests them, and keeps them within the speed budgets | `plan` · `build` · `verify` | — | The screens' code, their `e2e` tests, the web-speed budgets of `Quality Standards` |
| `engineer` | Software engineer: backend, full stack, technical architect | Designs and builds the system behind the screens | `architect` · `plan` · `build` · `verify` · `publish` | The definition, of a change with an `ADR` | The `ARCH` documents and the code |
| `accessibility-specialist` | Accessibility specialist | Checks every screen against WCAG, by tool and by hand with a screen reader | `design` · `verify` · `accept` | — | The accessibility findings and their severity ([`ARCH-25`](../architecture/screen-checks.md)) |
| `qa-engineer` | QA engineer, test engineer | Tries to break the change: the sweep, the role × action matrix, what no test covers | `plan` · `verify` · `accept` | — | `verify`'s findings, the `Test Data` |
| `performance-analyst` | Performance analyst | Says what to measure and reads it after release: the service's numbers, not page speed | `specify` · `measure` | — | The metric of a change and its dashboard |

**Where OpenPEDD departs from the sources**: they give a formal sign-off only to the product manager,
who accepts stories. Here `product-designer` approves the merge of a change with screens and `engineer` the definition of
a change with an `ADR` too, because each is where that role's work enters the product. `product-engineer`
approves both, so a small team always has a decider. A role that approves nothing still owns what its
row says, and its findings reach the merge through the judges and `verify`'s comment.

A title with no row is held as the nearest role: a service or motion designer as `product-designer`; a delivery manager as `product-manager`; a content strategist or a translator as
`content-designer`; a test analyst as `qa-engineer`.
