---
title: Goal
description: An item of Business · why the product exists, for whom, how far it goes, and what it must achieve
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# Goal

An item of **Business** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Why the product exists, for whom, how far it goes, and what it must achieve |
| **Its elements** | The problem; the audience and its languages; what is in and what is left out; the constraints of technology and budget; who else has an interest; each objective, with its metric, target and date |
| **Needs first** | — |
| **Opens** | First of all, from a conversation with the client and their documents. It closes with the targets, once the [Initial Assessment](initial-assessment.md) gives the starting values; without one, a target and a date alone |
| **Done when** | Every objective has a target and a date, and the client confirmed what is left out |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What is in and what is out, and how much is to be achieved. Decided by: the client | `answered` |
| Source | A conversation with the client | `answered` |
| Transformation | What the client wants becomes objectives: each wish is asked *how would you see it has happened?*, until it is a number; one with no number goes to the problem. What limits how it is built becomes a constraint; what is taken for true without proof, an assumption in [`open/risks.md`](../../../open/README.md#risks) | `answered` |
| Standard | [The form](#the-form). Three or four objectives at most; each has one metric, a target, a date and how it is measured. The client approves it with the roles and the processes | `verifiable` |
| View | [A card per objective](#the-view) | `answered` |
| Freshness | The date of an objective passed, a target was met, or a constraint changed. `measure` checks it when it reads the metrics; the client decides the next target | `answered` |

## The form [#the-form]

A document in `foundations/business/`, titled `Business Context`. **Asked** of a person · **read** from a document · **proposed** by the agent and confirmed · **computed** from other items, never written.

| Section | Field | Filled | What is asked | Serves |
|---|---|---|---|---|
| Problem | — | Asked | What happens today that should not, and what does it cost you? | Knowing what not to build |
| Audience | Who, and in which languages | Asked | Who will use it, and in which languages? | Roles; the languages of every screen |
| Stakeholders | `Who` · `Interest` · `Decides` | Asked | Who else gains or loses with this, and who has the last word? | Whom to ask, and who approves |
| Objectives | `OBJ` (`OBJ-nn`) · `Objective` | Asked | If this goes well, what is different? | Which processes matter |
| | `Metric` · `Measured by` | Proposed | Is this the number that says so? Where would we read it? | Knowing whether it worked |
| | `Target` · `By` | Asked | How far should it get, and by when? | Priorities |
| | Starting value | Computed | — From the [Initial Assessment](initial-assessment.md) | Knowing how far it moved |
| Constraints | `Constraint` · `Kind` (`technology` · `budget` · `legal` · `other`) · `Comes from` | Asked | Is there something we must use, or not exceed? | [System Structure](system.md), [Environments](environments.md) |
| Out of scope | `Left out` · `Goes to` | Asked | What are we not doing now? | Closing the scope |

```markdown
| OBJ | Objective | Metric | Target | By | Measured by |
|---|---|---|---|---|---|
| `OBJ-01` | Know each day's result | Share of sales with their real cost | 100 % | 2027-03-01 | Sales with a cost, over all sales of the day |
```

## The view [#the-view]

Per objective, a bar from its starting value to its target, with the date; the value of today joins when its metric is
connected, and is marked as missing until then ([`DEC-58`](../../../decisions/DEC-58-goal-roles-processes.md)). When less is better,
the bar says so ([`MKT-42`](../../market/goals-roles-processes.md)). Under it, the processes that serve it. A value that is text draws no bar.
