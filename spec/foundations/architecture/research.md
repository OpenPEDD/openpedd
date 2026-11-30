---
title: Research with people
description: ARCH-26 · When a change researches with the people who use the product, which method answers which question, how big a study is, where its record lives, and what an agent may and may not do in it
owner: Kevin
version: "1.1"
updated: "2026-11-30"
---

# ARCH-26 · Research with people

What the client says is not what the people who use the product do. **A study is run with people, and
an agent prepares and digests it; it never stands in for them** ([`MKT-25`](../market/ux-research.md)).
`/design-research` runs it ([design](../../modules/design/prd.md)).

## When

| Moment | Question | Method | Size |
|---|---|---|---|
| Before the first PRD, when the people who use the product are not the client | Who are they, what are they trying to do, how today, where it hurts | Interviews and visits, observation, support logs, analytics | 5 per group of users |
| A new navigation, or one that changes its entries | Can people find things where we put them | Tree test (an open card sort first, when there is no structure yet) | 50+ per tree to compare; 15 for a card sort |
| A change with a new flow (recommended on `full`) | Can people finish it, and where do they stumble | Usability test of the winner, in Claude Design's prototype or the mockup | Rounds of 5, each testing the fix of the last |
| Before and after a change meant to improve a flow | Did it get better | Benchmark: task success, time, SEQ, the same tasks | 20–25 at least (about ±20 %); 40 for ±15 % |

**Every study is tagged `discovery` or `benchmark`.** Five people find frequent problems; they measure
nothing: a figure from a discovery study is never reported as a measure. Two groups of users are two
rounds of five, one per group: a round of five split between them finds neither group's problems.
**The prototype speaks the participants' language**: its interface and its `Test Data`; content in
another language is said in the plan, as a limit of the study.

## The study

A study lives in `changes/<CHG>/research/<study>.md`, written as the work goes:

| Part | Holds |
|---|---|
| Question and tag | The one question it answers; `discovery` or `benchmark` |
| Method and people | The method, how many, which roles, each as `P1`, `P2`…: never a name |
| Tasks | Taken from the flows and criteria in scope, written as goals ("pay March's invoice"), never as clicks |
| Metrics | Task success with its interval; SEQ against its 5.3–5.6 average; SUS against 68; never NPS for a change |
| Findings | Each one a fact with its evidence (who, which task, a quote or a timestamp), the `FR` it touches, and its severity as [`ARCH-14`](review-lenses.md#interface-findings) defines it, with "who it stops" observed, not guessed |
| What it changes | Each finding that changes what a requirement says is a `proposal` delta; each that changes only the screen goes back to `design`; the rest stay facts, cited |

**Consent and recordings stay out of the repository**: the record names where they are, their
retention date (two years at most, unless `Privacy` says less) and that consent is stored with them.
Extracts in the record are anonymized. People with access needs take part from the first usability
round, each with their own assistive technology.

## What an agent does

| It does | It does not |
|---|---|
| Picks the method for the question, writes the plan, the script, the tasks from the flows, the consent text and the notes sheet | Run a session in place of a person, or call a synthetic user a participant |
| Pilots the script with a simulated participant, labelled as not evidence | Report anything a simulation said as a finding |
| Digests the notes into findings, each with its quote or timestamp, and the metrics with their intervals | Keep a finding it cannot trace to a person and a moment |
| Proposes the deltas and the `fix` changes the findings call for | Decide them: the person does, at the stage's gate |
