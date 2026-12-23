---
title: architect
description: Stage 2, only when the change has a how to decide · The team decides how to build what specify defined, after reading the spec, the code and those who solved it before
owner: Kevin
version: "2.3"
updated: "2026-12-23"
status: draft
---

# Stage 2 · `architect`

**Mode:** interactive, with the team · **Runs:** only when the change meets one of [its tests](#when-it-runs), once [the rest is settled](../../foundations/architecture/checklist.md#architecture) · **Approved by:** a person of the team, on the pull request ([`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md))

## What it is

Where **how** to build what `specify` defined is decided. `specify` talks with the client in their
words; `architect` is the team's, so the client is never asked what only the team can answer, and
the how is never skipped. It works on the change's branch and edits the spec there, each edit listed
in the pull request's `Spec` section ([`RULE-10`](../../foundations/rules/cycle.md#rule-10)).

**It reads before it proposes.** A proposal tied to what already exists, checked against the code
and against those who solved the problem before, is decided in minutes; one built on assumptions
becomes a bug in production.

## When it runs [#when-it-runs]

Any one test is enough. With none, the change goes from `specify` to `design` or `build`.

| Test | For example |
|---|---|
| An outside service | A payment provider, a mail service, a model |
| Anything asynchronous | A webhook, a queue, a scheduled job, a retry |
| Auth between systems | OAuth, a signed token, an API key |
| A failure halfway | Charge and record; claim and process |
| A new entity, or a change to the schema | A table, a column, a relation |
| A `NFR` tighter than `Quality Standards` | A response time, a volume, a retention of its own |

## Inputs

| What | From |
|---|---|
| The approved `FR`s, `NFR`s and flows in scope | `specify` |
| The current code: the modules it touches and the ones it could reuse | The repo |
| Outside facts already surveyed: competitors, tools, prices | `Market`, if the project has it |

## Context pack

The `NFR`s, `FR`s and flows in scope · `Architecture Rules` · `Security Policy` · `Domain Model` ·
`Integrations` · `Quality Standards` · `Privacy` · the area's existing `ARCH` and `ADR`. Budget:
**15,000 tokens**; the code and the references are opened by the agent, not packed.

## Procedure

1. **Reads the spec in scope and the code it touches**, in parallel. The proposal starts from what exists.
2. **Turns the `NFR`s into quality scenarios**: stimulus, response, measure.
3. **[Researches and recommends](#research)**: the needs from the definition, the options from outside, one recommendation for each choice.
4. **Looks for what to reuse** before building. Reusing is the default; building is justified.
5. **Verifies every assumption about the current system against the code** ([`RULE-21`](../../foundations/rules/cycle.md#rule-21)).
6. **Does the numbers with real prices**, with source and date, when a provider charges.
7. **Draws the sequence** of each flow that answers yes to one of [the four questions](../../foundations/architecture/definition-map.md#sequence-questions): it proposes it, says which one, and writes it with the person under the flow's `#### Sequence`. `pedd check` warns on a flow that names an outside service or something asynchronous and has none.
8. **Designs how it fails**: every operation with more than one write says how it survives a crash between them (one transaction, an idempotent retry, or a compensation); every contract between modules gets a check that fails before production; each measurable `NFR` becomes a fitness function.
9. **Updates the data model**: migrations and the schema `views.data-model` names, each table commented with its `ENT` when its name does not say it ([`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md)), who writes each column, the policies per role, retention and deletion.
10. **Asks the team every open decision at once**, in one sheet, each with its options and a recommendation ([`RULE-26`](../../foundations/rules/cycle.md#rule-26)), and **records each** where it belongs: a row in the area's decisions table, or an `ADR` when it has real alternatives and lasting consequences.
11. **A `FR` or `NFR` that cannot be met as written** is edited on the branch as a `deviation`, listed in the `Spec` section; the client decides it, since it changes the what.

## Research and recommendation [#research]

It opens when Business, Domain and Product are settled ([`ARCH-37`](../../foundations/architecture/checklist.md#architecture)), and is written in
`changes/<DEV>/architecture.md`.

| # | Step | Leaves |
|---|---|---|
| 1 | **Needs**: what the definition asks of the how, read item by item. Who sees which rows, how much and how fast, what runs alone, what cannot be left halfway, who it connects with, what is kept and for how long | A table: need · what asks for it · its number |
| 2 | **What exists**: each need tried on [the base](../../foundations/architecture/items/system.md#base) and on the product's own code | *Met*, with the file; or a **choice** |
| 3 | **Choices**: the needs left, joined when one answer settles several, the one that changes the rest the most first | A list, each as a question |
| 4 | **Options** of each choice: two to four, what exists extended always among them. Three references that solved it, one of them read in its code and its issues; each fact with its source and date, or marked *from memory* | A table: option · how it meets each need · what it costs, today and at the expected size · what it breaks |
| 5 | **Recommendation**: the simplest option that meets every need, why, what would change it, and what undoing it costs | One per choice |
| 6 | **Confirmation**: all together, in one sheet; the team answers | An `ADR` for each choice, with the discarded ones; the item's row in the checklist |

A need with no number is asked before researching: without it, options cannot be told apart. **No choice is taken from a
technology**: one that answers no need is left out.

## Outputs

| What | Where |
|---|---|
| Decisions: rows in the area's table, and `ADR`s | `decisions/`, citing the `NFR`s they answer |
| Sequences | Under each flow's `#### Sequence`, or the integration's `ADR` |
| The data model and the updated `ARCH` documents | The schema in the code; `foundations/architecture/` |
| Fitness functions and contract checks | For `build` to load into the pipeline |
| `deviation` edits to the PRD | Listed in the pull request's `Spec` section |

## Review

No judge of its own: **a person of the team approves it on the pull request** before `build`, and the
`spec-judge` reads the `ADR`s with the rest of the definition. What the code then does against it is
`verify`'s.

## Keep in mind

- **Hardest-first.** The riskiest part is solved first, because it changes the rest the most.
- **The how does not change the what.** If meeting a `NFR` needs changing what the user sees, it is a `deviation`, and the client decides.
- **The reason goes in the decision, not in the chat.**
- **What pays the most**: reading a competitor's code, reusing instead of building, verifying against the code, and real prices.

## Skills, agents and tools

| Kind | Name | For | Leaves |
|---|---|---|---|
| Skill | `/architect` | The whole stage | Decisions and `ADR`s, sequences, the data model, fitness functions |
| Skill | `/architect-research` | [Research and recommendation](#research) | `architecture.md`: the needs, the options compared and one recommendation per choice |
| Skill | `/architect-adr` | Recording a decision | A row in the area's table, or an `ADR` |
| MCP | `get_context_for` | The pack | — |

## Per track

| Track | Runs |
|---|---|
| `full` | When the change meets one of [its tests](#when-it-runs) |
| `fix` · `chore` | Never. A `chore` that changes the architecture records its decision in its PR |

## Sources

C4 · ADR / MADR · arc42 · fitness functions · Spec Kit (`/plan`) · BMAD (architect) · OWASP ASVS · the architecture of Reclee's Automations, where this procedure was first
run end to end.
