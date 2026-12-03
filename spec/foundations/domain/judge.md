---
title: Judge
description: ENT-12 · The reviewer of a stage, always another session
owner: Kevin
version: "1.2"
updated: "2026-12-03"
---

# ENT-12 · Judge

A judge reviews what a stage produced and says whether the next stage can start. **It is never the
session that generated** ([`RULE-12`](../rules/cycle.md#rule-12)): it starts without the generator's
conversation, receives only the spec and the output, and uses its own model. **A judge reports; the
tool decides**: it gives each finding a severity, and whether a finding blocks is a fixed rule `pedd`
applies ([`ARCH-13`](../architecture/review.md#what-blocks)).

| Field | What it holds |
|---|---|
| `name` | `<what-it-checks>-judge`: `spec-judge`, `design-judge` |
| `stage` | The stage it judges |
| `checks` | What it verifies |
| `lens` | When one judge runs once per lens, the lens of this run |
| `passes_when` | The exit condition |
| `model_role` | `judge`, or `judge_confirm` for the refuter that tries to disprove a high finding |

Three judges ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)):

| Stage | Judge | Passes when |
|---|---|---|
| `specify` | `spec-judge` | Nothing left to guess; every requirement measurable, with its `AC`; an `ADR` for each choice with real options |
| `design` | `design-judge` | Every `FR` has a screen, every state is there, copy from the glossary |
| `build` | The task's tests and the pipeline checks | All green |
| `verify` | `verify-judge`, one hunter per lens, and its refuter | No blocking findings; every `AC` green |

**Each criterion has a test named with its ID**: `pedd check` checks it, not a judge, and fails on a
criterion with none.

How a judge runs on a Claude Code subscription, and how its precision is measured, is in
[`ARCH-04`](../architecture/agents.md).
