---
title: Rules
description: An item of Domain · what always holds, and what happens when it does not
owner: Kevin
version: "1.4"
updated: "2026-12-22"
---

# Rules

An item of **Domain** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What always holds, and what happens when it does not |
| **Its elements** | Each rule: what must hold, where it comes from (a law, a regulator, a contract, a policy), and what happens when it is broken. How a value is shown, a date or an amount, is no rule: it is the [Design System](design-system.md#the-form)'s ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) |
| **Needs first** | [Processes](processes.md), [Glossary](glossary.md) |
| **Opens** | From the processes and the glossary, the laws and the contracts; from the [Initial Assessment](initial-assessment.md) too, for the policies already in place. A rule of one module moves to its PRD once the modules are known |
| **Done when** | Every rule names its source and what happens when it is broken |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What always holds, and what the system does when it does not. Decided by: the client | `answered` |
| Source | [Processes](processes.md), [Glossary](glossary.md), laws, contracts and the policies of the [Initial Assessment](initial-assessment.md); whoever answers for the process | `answered` |
| Transformation | Each *always*, *never*, *only if* and *unless* said in a process becomes one sentence with the glossary's names. It is asked where it comes from and what happens when it is not met. An exception is written in the rule, never left out | `answered` |
| Standard | [The form](#the-form). One rule, one sentence, that a person can answer yes or no to in a real case | `answered` |
| View | [The list by entity, and the decision table](#the-view) | `answered` |
| Freshness | The law, the contract or the policy changes, or a development does. `specify` writes the new version and `verify` proves it with its example | `answered` |

## Two kinds [#kinds]

| Kind | Is | Example | When it is broken |
|---|---|---|---|
| `definition` | How something is worked out or what counts as what | The free space of a room is its capacity minus the pallets counted | It cannot be: a different result is a defect |
| `policy` | What a person or the system must, may or must not do | An invoice carries the client's tax number | It can be, so it says what happens |

The two come from the industry's own standard ([`MKT-43`](../../market/glossary-and-rules.md)).

## The form [#the-form]

`foundations/rules/<subject>.md`, as `RULE-nn`. Found in the assessment, it is a row of *Rules and regulations* until it is kept.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| The sentence | Asked | What must always be so? What must never happen? | The requirement |
| `Kind` | Proposed | — `definition` · `policy` | Knowing whether to ask the next one |
| `Comes from` | Asked | Who says so? A law, a contract, or the company's own choice | Knowing who can change it |
| `If broken` | Asked, of a `policy` | And if someone needs to do it anyway? `stops` · `warns` a role · `allowed`, and who did it is kept | The other paths of the use cases |
| `Exceptions` | Asked | When is it not so? | The criteria |
| `Applies to` | Proposed | — Its processes and entities | Who is affected when it changes |
| Example | Asked | Tell me one real case, with its numbers | Its test |

```markdown
## RULE-03 · An invoice always carries the client's tax number [#rule-03]

| Field | Value |
|---|---|
| Kind | policy |
| Comes from | Law: the tax office |
| If broken | stops |
| Exceptions | A sale to a final consumer |
| Applies to | `PRC-11` · `ENT-07` |
```

**When the answer depends on two conditions or more**, a decision table replaces the paragraph: one column per condition, one row
per case, **its last column `Result`**. A combination nobody answered is a row with an empty result, and is asked.

**A rule of one module** stays here until [Modules](modules.md) is cut; then it moves to its PRD, with its ID.

## What is checked [#checks]

| Found | By |
|---|---|
| A rule that names a process or an entity that does not exist | The `rules` view lists it, today |
| A `policy` with no `Comes from` or no `If broken` | `pedd check`, `rules`: a warning ([`DEC-67`](../../../decisions/DEC-67-glossary-rules-branch-checks.md)) |
| A decision table with a case left unanswered | `pedd check`, `rules`: a warning |
| A rule with no test | `pedd check`, `complete`: a warning, once a test names a rule ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)) |

## The view [#the-view]

A list grouped by entity: the sentence, where it comes from and what happens when it is broken. Open, its example, its decision table,
its ID, and the development that brought it and those that changed it, taken from the cycle and written by nobody.
