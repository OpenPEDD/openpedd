---
title: Reviewing the framework
description: ARCH-27 · How each piece of the framework is judged by the rule of its kind, where the data comes from, how drills are run, and how a piece is kept, improved or removed
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# ARCH-27 · Reviewing the framework

A **piece** is anything a change runs or a person reads: a stage, a judge or one of its lenses, a
view, a check, a PRD section, a diagram. Each is kept, improved or removed by the rule of its kind
([`DEC-51`](../../decisions/DEC-51-measuring-the-framework.md)), never by use alone.

## The kinds [#kinds]

| Kind | For example | Judged by | Never by |
|---|---|---|---|
| **Frequent** | `specify`, `spec-judge`, the `prd` and `entities` views | Use per change; for a judge, its findings accepted over raised and its rounds | — |
| **Insurance** | `verify-judge`'s security and permissions lenses, the `security` view, the `criteria`, `locked` and `loose` checks | Its **drills**, and the bugs at the merge in its lens | Its use |
| **Reference** | The glossary, the entities, the `context` view | Who reads it, agents included; whether questions of *what does X mean* go down | How often it changes |

## The rule [#the-rule]

| The piece | Then |
|---|---|
| Frequent, used, with effect | **Keep** |
| Frequent and used, but few findings accepted or many false alarms | **Improve**: drop what is always rejected, ask it for evidence |
| Frequent and unused in the window (10 changes), or saying what another says | **Turn it off** for a few changes; it goes only if nothing worsens |
| Insurance that missed a drill, or let a bug of its lens reach the merge | **Improve** |
| Insurance with no drill in the last month | **Drill it** |
| Reference nobody reads, people or agents | Turn it off, as a frequent one |

No frequent piece is judged before its window. A piece removed records why in a `DEC`.

## Drills [#drills]

Once a month, on a throwaway branch of a recent change, a person plants **one known defect** in the
lens of an insurance piece (a role that can delete what it should not; a criterion whose test asserts
nothing; a test changed after it was locked), runs the cycle that would catch it, and records the
result: `pedd pieces drill <piece> caught|missed --note <what was planted>`. The branch is deleted.

## Where the data comes from [#data]

| Data | Source | Read by |
|---|---|---|
| Steps, rounds per judge, human time | `step` and `human` events ([`ENT-23`](../domain/trace-event.md)) | `pedd pieces`, `pedd time` |
| Views opened | A `view` event per `pedd view`: which view, never what it shows | `pedd pieces`; every open in the Cloud |
| Drills | A `drill` event | `pedd pieces` |
| Findings raised and accepted | `verify`'s threads in the pull request: fixed, or refuted | The Cloud |
| Bugs at the merge the spec covered | Each bug issue names its requirement (`Spec: FR-…`) and the judge that let it through ([cycle](../../modules/cycle/prd.md#the-cycle-metric)) | The Cloud, or by hand |
| What agents read | The MCP's `get_doc` and `get_context_for` | The MCP, when it is built |

A source not measured yet is reported as **not measured**, never as zero ([`RULE-22`](../rules/cycle.md#rule-22)).

## The review [#the-review]

Monthly: `pedd pieces`, one row per piece with its kind, uses, rounds, drills and reading; the team
decides each row, and a removal or an addition is a `DEC`.
