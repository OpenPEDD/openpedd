---
title: Cycle
description: The stages in order, the one that runs only when needed, the two optional ones, the moments a person decides, and how the process is measured
owner: Kevin
version: "2.4"
updated: "2026-12-20"
status: draft
---

# Cycle

```
 specify ──► [architect] ──► design ──► build·tests ─► build·code ──► verify ──► merge     publish · measure
 (client)    (team, when     (interactive) └──────── delegated ────────┘     (human)    (optional)
               needed)
```

**Four stages, a fifth when the change needs it, one branch and one pull request per change** ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md), [`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md)). **A stage is a moment a person decides; a step is a session with its own context pack.** Each step starts clean, with only what it needs.

| # | Stage | Mode | Does | Takes in what was | PRD |
|---|---|---|---|---|---|
| 1 | `specify` | Interactive, with the client | The PRD or the edit to it, in the client's words, with the `spec-judge`; `--map` reads a product that exists, `--business` maps how the client works | `map` | [specify](../specify/prd.md) |
| 2 | `architect` | Interactive, with the team; **only when the change meets one of [its tests](../architect/prd.md#when-it-runs)** | How it is built: `ADR`s, sequences, the data model, fitness functions | — | [architect](../architect/prd.md) |
| 3 | `design` | Interactive | Mockups in code on the brand system; the person picks the winner in the session; what seeing it reveals goes to the spec on the same branch | — | [design](../design/prd.md) |
| 4 | `build` | Delegated, in two steps | **`build·tests`**: the tasks and the tests from the criteria, red, locked with `pedd lock`. **`build·code`**, another session: each task until its tests pass, never changing a locked test. What cannot be done as written is edited in the spec and listed in the PR's `Spec` section | `plan` | [build](../build/prd.md) |
| 5 | `verify` | Delegated, then human | Another session reviews by lens, a refuter filters; its findings go in the PR. **A person reads them and merges, or sends it back** | `accept` | [verify](../verify/prd.md) |
| — | `publish` | Optional | What outside people read: help, API Reference, release notes | — | [publish](../publish/prd.md) |
| — | `measure` | Optional | On the review date, the metric against its target | — | [measure](../measure/prd.md) |

`publish` and `measure` are turned on in `workspace.yaml` when the product has outside users or a
metric to review.

## Where people intervene

| Track | Moments | Which |
|---|---|---|
| `full` | 3, and 4 with `architect` | Approving the definition on the PR · the team approving the how, when `architect` ran · picking the mockup in `design` · merging after `verify` |
| `fix` | 1 | Merging after `verify`; with `--urgent`, after deploy |
| `chore` | 1 | The team's normal code review |

Outside the table, a person steps in only for a judge failing three rounds
([`RULE-15`](../../foundations/rules/cycle.md#rule-15)), or something irreversible or costly
([`RULE-14`](../../foundations/rules/cycle.md#rule-14)). If that happens often, the spec or the judge
is wrong, and it is fixed there.

## The cycle metric

**Bugs found at the merge that the spec already covered.** The target is zero. Each bug's issue names
its requirement (`Spec: FR-…`) and the judge that let it through, and that judge is fixed.

## Process metrics

Measured per change and per stage, to improve the process, never to rank people. Which piece of the
framework to keep, improve or remove is [Reviewing the framework](../../foundations/architecture/framework-review.md) (`pedd pieces`).

| Metric | Shows |
|---|---|
| Lead time | From the approved definition to production |
| Human time | Hours of people per stage, per person, per [role](../../foundations/domain/team-role.md), per piece kind and per credit, from the messages they typed ([`DEC-43`](../../decisions/DEC-43-human-time.md), [`DEC-44`](../../decisions/DEC-44-team-roles.md)): `pedd time`. **Read first: the hours of `specify`, `architect` and `design`**, per change, where most of the time goes ([`DEC-61`](../../decisions/DEC-61-requests-ideas-interview.md)). It calibrates the weights of the sizing catalog ([`ENT-23`](../../foundations/domain/trace-event.md#steps)) |
| Rounds | How many times each judge rejected, and how many findings went back to `build` |
| Agent cost | Tokens and cost per stage; a task over 100,000 tokens is marked as badly cut |
| Delivery | Deploy frequency, change failure rate and time to restore |
