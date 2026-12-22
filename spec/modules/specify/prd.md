---
title: specify
description: Stage 1 · Defines what is built and why, maps what exists, in the client's words; opens the change's pull request
owner: Kevin
version: "1.19"
updated: "2026-12-22"
status: draft
---

# Stage 1 · `specify`

**Mode:** interactive · **Person:** approves the definition on the pull request, before `build`

## What it is

The first stage ([`ENT-10`](../../foundations/domain/stage.md)): where **what** is built, and **what for**, is defined. It writes the spec on the change branch and
opens the change's one pull request, whose `Spec` section lists every edit
([`RULE-10`](../../foundations/rules/cycle.md#rule-10)). It produces a PRD, or the edit to an existing
one, complete enough that later stages have nothing to guess. **The more complete the PRD, the fewer
assumptions in the middle.** It also takes in what were stages of their own
([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)):

| Mode or step | Does | Detail |
|---|---|---|
| `/specify --map` | Reads a product that exists and writes its PRDs, module by module | [map](../map/prd.md) |
| `/specify --business` | Maps how the client's organization works today and with the system | [map](../map/prd.md#business-mode) |

**It starts from a [request](../../foundations/domain/request.md) already taken** (`ENT-25`), copied into the development's `definition.md`, or from what the team defines with it ([`ARCH-21`](../../foundations/architecture/requests.md#accepted)).

**The brand comes before any PRD** of a product with screens: with no `Brand System`, `specify` asks it
first, *I have one*, *make one* or *later*, and `/design-brand` takes the first two ([`DEC-52`](../../decisions/DEC-52-brand-before-prds.md)).

**The screen map comes before any PRD** of a product with screens: section, screen, module, tabs,
permission and where each role lands, each role's day walked through it, and the client clicks it on a
prototype of the shell. Modules are cut from it: one screen, one module; one tab, one PRD
([`DEC-54`](../../decisions/DEC-54-screen-map-before-prds.md), [`ARCH-30`](../../foundations/architecture/screens.md)). A PRD whose
module is in no screen is not `specified`.

The how is not asked here: when the change meets one of [`architect`'s tests](../architect/prd.md#when-it-runs), `specify` says so at the end and the team takes it there ([`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md)).

## Inputs

| What | From |
|---|---|
| A [ready request](../../foundations/architecture/requests.md#ready), the story (*As a…, I want…, so that…*), or the client's definition. What is only a wish stays in `open/ideas.md` ([`ENT-19`](../../foundations/domain/open-item.md)) | The person; the story, from the tracker; `changes/<DEV>/definition.md` |
| What the product already does in that module | The `live` PRD and the code, if any |

## Context pack

`Business Context` · `Domain Model` (the entities in scope) · `Glossary` · `Roles & Permissions` · `Screen map` ·
`Tracking Plan` · `Privacy` · the current PRD for a change. Budget: **12,000 tokens**.

## Procedure

1. **Frame.** Who, what triggers it, in what state it ends, the job the user hires the product for; the `Success metric` with `baseline`, `target`, `review date` and the `Tracking Plan` event; `Out of scope`. Then it **asks, in one sheet, everything the rest of the change still lacks**, each question with its options and a recommendation ([`RULE-26`](../../foundations/rules/cycle.md#rule-26)); the steps below write the answers.
2. **Flows.** Each [written as a use case](../README.md#use-case): its goal, preconditions and actors, the `Main flow`, then each alternative and each exception with its own steps and where it returns or ends. Each answers [the four questions of a sequence](../../foundations/architecture/definition-map.md#sequence-questions); one yes, and `architect` draws it ([`DEC-68`](../../decisions/DEC-68-domain-and-architecture-items.md)).
3. **Requirements.** From the flows: `FR` (what the user does or sees) and `NFR` (a quality with its number and how it is verified), in EARS ([`ENT-03`](../../foundations/domain/requirement.md)). Each one names **what it needs from another module**, in `depends_on`.
4. **Permissions and data.** A matrix of role × action. **Who writes each field, and through which door**: the screen, the API, the assistant, a trigger or only the system. Which fields are personal, how long they are kept and how they are deleted, from `Privacy`.
5. **States.** The transitions the flow touches, in the entity's `Transitions`, valid and invalid. **Also those that come from outside the flow**: a plan that goes down, a parent that closes, a subject that is deleted. Each with what happens to the work in progress.
6. **Contracts**, when there is an API or an integration: input, output, errors ([`ENT-05`](../../foundations/domain/contract.md)). **Every name the change adds** gets its label in each locale column of the Glossary ([`DEC-33`](../../decisions/DEC-33-names-per-locale.md)).
7. **Criteria.** At least one `AC` per `FR`, in `Given / When / Then` ([`ENT-04`](../../foundations/domain/acceptance-criterion.md)). Each becomes a test named with its ID.
8. **Variations**, when a flag, a plan or an A/B test exists.
9. **What `architect` needs.** It checks [`architect`'s tests](../architect/prd.md#when-it-runs) against the change and says which one each flow meets: an outside service, anything asynchronous, a new entity. A technical question the client raises is noted for the team, not answered here.
10. **The `spec-judge`**, and back to whichever step it points to. Then the **sweep against the prototype**: every screen and tab the PRD adds is in the screen map and the prototype, and `pedd check` (`screens`) is green ([`RULE-57`](../../foundations/rules/definition.md#rule-57)).
11. **Opens the pull request** with every edit listed in its `Spec` section, and a person approves the definition there.

If an entity or a cross-module rule needs defining along the way, **it goes in the foundations, not
in the PRD** ([`RULE-01`](../../foundations/rules/writing.md#rule-01)).

## Outputs

| What | Status |
|---|---|
| The PRD or its edit, on the change branch | `draft` → `specified` on approval |
| New `Q`s | Open; none blocking |
| The definition notes, when a client defined it in a conversation | `changes/<DEV>/definition.md` |
| The change's pull request, its `Spec` section listing every edit | Draft until `verify` |
| The change's issue (the one that already exists, if any). Created once: it looks up the anchor line and updates before creating ([`ARCH-15`](../../foundations/architecture/tracker.md)) | Names the change |

## Judge

| Agent | Checks | Passes when |
|---|---|---|
| `spec-judge` | Reads the PRD **without the conversation** and lists what it would have to guess to build it; every requirement complete and measurable, no vague words (*fast*, *easy*), no contradiction with the spec, every `FR` with its `AC`, every action with its permission; every field with who writes it; every outside transition with what happens to the work in progress | Nothing to guess, or opened as a `Q`; all green |

A judge is never the session that wrote the PRD ([`ENT-12`](../../foundations/domain/judge.md)). Then a person approves the definition on the pull request.

## Keep in mind

- **A change on an `unmapped` module maps it first**: `/specify --map` writes what the code does today, and the change is an edit over that ([`DEC-13`](../../decisions/DEC-13-map-on-demand.md)).
- **The body states what governs** ([`RULE-02`](../../foundations/rules/writing.md#rule-02)). In a change, the PRD is written as if it had always said the new thing; `git log` keeps what it said before.
- **Search the whole spec before writing.**
- **A contradiction is resolved on the spot** ([`RULE-09`](../../foundations/rules/writing.md#rule-09)).
- **Answers go in the PRD**, not in the conversation: nobody else reads the conversation.
- `Out of scope` is the only section written in the negative.

## Skills, agents and tools

| Kind | Name | For | Reads | Leaves |
|---|---|---|---|---|
| Skill | `/specify` | The whole stage; `--map` and `--business` | The idea or the story; the module's `live` PRD and code | The PRD or its edit, judged; the pull request; the change's issue; whether `architect` runs |
| Skill | `/specify-flow` | Flows, requirements and criteria for something new | The frame and the answers to the sheet; the foundations it cites | Flows, `FR`, `NFR`, contracts and `AC`s |
| Skill | `/specify-story` | The edit of a story | The story and its criteria, from the tracker; the PRD it touches | The edit to the IDs it touches |
| Skill | `/specify-define` | Placing a loose definition in the right layer | A loose definition | The definition in its layer: an `ENT`, a `RULE`, the glossary or a foundation |
| Skill | `/specify-fix-doc` | Correcting, splitting, moving or retiring a document | The document and its `git log` | The document corrected, split, moved or retired |
| Skill | `/specify-interview` | A client's definition, in a conversation until it is complete ([`ARCH-18`](../../foundations/architecture/definition.md)) | What the client says; the spec and the code, to drop what is answered | `changes/<DEV>/definition.md`: each item of the scope's map with its state and the client's words; the summary the client confirmed |
| Skill | `/idea` | Sending something to `open/ideas.md` without breaking the work | Something loose said while working | A line in `open/ideas.md` |
| Agent | `spec-judge` | The judge | — | — |
| MCP | `search_spec` · `resolve_id` · `get_doc` | Read before writing | — | — |

## Per track

| Track | What changes |
|---|---|
| `full` | The whole procedure; for a story, only the steps it touches, as an edit to its IDs. Same judge |
| `fix` · `chore` | Does not run |

## Sources

Spec Kit (`/specify`, `/clarify`, checklist) · Kiro (EARS) · Cockburn (flows) · JTBD · Shape Up ·
Lean Startup · ATDD · C4 · ADR / MADR · pdd-kit (variations) · Reclee Spec (`/flujo`, cold read).
