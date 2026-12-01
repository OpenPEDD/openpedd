---
name: design-research
description: Plan, prepare and digest a study with the people who use the product - interviews before the first PRD, a tree test for a new navigation, a usability test of a new flow, a benchmark before and after - and turn what they did into findings with evidence, deltas and fix changes. Use when someone asks for "user research", "test with users", "usability test", "investigación con usuarios", "testear con usuarios", "card sorting", "tree test", "benchmark", or when a change brings a new flow. The sessions are run by people; this skill never stands in for them.
---

<!-- Source: OpenPEDD spec ARCH-26 v1.1, ARCH-14 v1.4, design PRD v1.10, MKT-25 v1.0 and DEC-38 v1.0. Change those first, then this file. -->

# Design research: with people, never instead of them

You prepare a study, the person runs it with real participants, and you digest what they did. **What a
simulation says is never a finding.** Read ARCH-26 first: it says when to research, with which method,
how many, and where the record lives.

## 1. The question

Write the one question the study answers, and tag it:

| Tag | When | Then |
|---|---|---|
| `discovery` | Finding what is wrong, why, and how people work | Small rounds: 5 per group of users, then fix and test again. Two groups are two rounds of 5, one per group: a request for 5 people across two groups is answered with the first group's round, and the second named in the plan with its date. No figure is reported as a measure |
| `benchmark` | Measuring whether something got better | The same tasks before and after; 20–25 people at least (about ±20 %), 40 for ±15 %; every metric with its interval |

Then pick the method for the question (ARCH-26, *When*). Two questions are two studies.

## 2. Prepare

In `changes/<CHG>/research/<study>.md`, or `design-runs/<YYYY-MM-DD>-research-<study>/plan.md` for a study asked for with no change:

1. **People**: how many, which roles, the recruiting criteria, `P1`, `P2`… Include people with access needs from the first usability round, with their own assistive technology.
2. **Tasks**, from the flows and acceptance criteria in scope, written as goals with a starting point and an end the person recognizes: *"You owe a client for March. Pay it."* Never the clicks.
3. **Script**: the consent preamble first (who runs it, why, what is recorded, for how long, who sees it, that they can stop); a warm-up; the tasks; after each task the SEQ (*"Overall, how difficult or easy was the task to complete?"*, 1 to 7); at the end SUS when it is a benchmark.
4. **Prototype**: the winner in Claude Design's prototype, or the mockup on the `Test Data` through the development menu, with the states each task reaches. **It speaks the participants' language**: its interface, and its `Test Data` (names, amounts, dates written as they write them). When the content is in another language (an English `Test Data` under a Spanish interface), ask for a copy in theirs; if there is none, the plan says so as a limit of the study.
5. **Notes sheet**: one row per participant and task: completed alone · with help · failed, time, SEQ, quotes with timestamps, what they did that they did not say.
6. **Pilot**: run the script once against a simulated participant to catch ambiguous tasks. Label it *pilot, not evidence*, and delete its answers.

Hand the person the plan, the script and the sheet. They run the sessions.

## 3. Digest

From the filled sheet:

1. **Metrics**: task success per task with its interval; SEQ against its 5.3–5.6 average; SUS against 68 (a C; not a percentage). A `discovery` study reports counts ("3 of 5"), never percentages.
2. **Findings**: each one a fact: who (`P2`, `P4`), which task, the quote or the timestamp, what they did; the `FR` it touches; its severity as ARCH-14's interface finding, with "who it stops" observed. One finding per cause, listing every participant it hit.
3. **What changes**: a finding that changes what a requirement says is a `proposal` delta, with its evidence; one that changes only the screen goes back to `/design-variants` or `/design-close`; one about a screen outside the change is a proposed `fix` change. The rest stay as facts in the record.
4. **Out of the repository**: recordings, consent forms, names and emails. The record says where they are, their retention date and that consent is stored with them.

## Never

- Run a session in place of a person, or report what a synthetic user or an AI interviewer said as what people did.
- Keep a finding without a participant and a moment behind it.
- Report a percentage from five people, or a score without its norm and interval.
- Put a recording, a name or an email in the repository.
- Decide the deltas: the person does, at the stage's gate.
