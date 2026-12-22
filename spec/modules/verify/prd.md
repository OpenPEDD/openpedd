---
title: verify
description: Stage 5 · The product judge of the delegated block; its findings go in the pull request, and a person merges
owner: Kevin
version: "1.16"
updated: "2026-12-22"
status: draft
---

# Stage 5 · `verify`

**Mode:** delegated, then human · **Person:** reads the findings in the pull request and merges, or sends it back

## What it is

The product judge of the delegated block. **Another session, with another model than `build`**,
reviews what was built against the spec and the foundations, gathers the evidence of each criterion,
and leaves **its findings as a comment on the change's pull request**. What does not pass goes back to
`build` on its own. **It ends with a person**: they read the comment and the pull request's `Spec`
section, try the change on its preview, and merge or send it back
([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)). Every edit to the spec the change made enters the
base with that merge ([`RULE-10`](../../foundations/rules/cycle.md#rule-10)).

## Inputs

| What | From |
|---|---|
| The change's pull request, its task commits and its `Spec` section | `specify` and `build` |
| The spec in scope, as edited on the change branch | `specify`, `design` and `build` |
| The tests of each `AC`, named with its ID, locked and green | `build` |

## Context pack

Per area, never the whole change: the area's `FR`s, `NFR`s and `AC`s · the diff of its commits ·
`Security Policy` · `Quality Standards` · `Architecture Rules` · `Roles & Permissions` ·
`Delivery Pipeline`. Budget:
**20,000 tokens per area**.

## Procedure

0. **Brings the base in, and reads what is left**: the base is merged into the change branch, and `pedd affected --branches` leaves nothing to review ([`ARCH-35`](../../foundations/architecture/development.md#crossing)). `pedd compare --against` the base then lists where the items it touched and the code differ, and what a judge has to read of the rest ([`ARCH-36`](../../foundations/architecture/comparison.md#stages)).
1. **Hunts by lens, in parallel**: one `verify-judge` session per lens that applies to the area ([`ARCH-14`](../../foundations/architecture/review-lenses.md)), each with only its lens and the area's pack. The Spec lens covers drift: whatever the code does that the spec does not say (an extra screen, an extra field). What a security finding names, and what Security reads, is in [`ARCH-14`](../../foundations/architecture/review-lenses.md#security-findings). Hunters read; `pedd` gathers their findings.
2. **Evidence**: runs each criterion's tests and takes **one screenshot per `AC` with a screen**, with the test data. Renders each one in every locale and fails on a raw key. With a Walkthrough declared, drafts it from the green tests' steps and walks it in the browser ([`ARCH-07`](../../foundations/architecture/walkthroughs.md)).
3. **Tests that can catch**, **only in the last round**: once no high finding is left, with the whole suite run once and green, and nothing else changing. Runs mutation testing over the change's code, breaking it on purpose; a mutant that survives in code implementing an `AC` is a `finding`. Then runs each `AC` again **with data it varies itself**, once `build` is done, so `build` could not have seen it. A criterion that passes only with the original data is a high `finding`.
4. **Processes**: a process whose planned version this change builds is walked step by step; proved, its planned version takes the place of the current one in `processes.md` ([`DEC-58`](../../decisions/DEC-58-goal-roles-processes.md)).
5. **Tracking**: the `Tracking Plan` events the metric needs are instrumented.
6. **Tries to refute what is serious**: every `high` finding goes to the refuter, a `verify-judge` session with the `judge_confirm` model, whose job is to prove it wrong from the code and the spec. Only what survives counts.
7. **`pedd` decides, not a judge**: it first checks that every task is ticked with its commit on the change branch, and that every edit to `spec/` is listed in the `Spec` section ([`ARCH-11`](../../foundations/architecture/pipeline.md#nothing-left-unrecorded)). With blocking findings ([`ARCH-13`](../../foundations/architecture/review.md#what-blocks)), back to `build` with new tasks (three rounds at most). Without them, writes **its comment** on the pull request (below).
8. **Marks the pull request ready**: merges the base into the change branch, solves the conflicts there, and runs the pipeline again ([`ARCH-06`](../../foundations/architecture/branches.md)). Fixes `verify` asked for are commits on the change branch, never a PR of their own.
9. **A person merges**, or sends it back ([`ARCH-13`](../../foundations/architecture/review.md#the-persons-last-step)): they decide each assumption and deviation in the `Spec` section, and the improvements. A change asked for becomes a task back in `build`; an edit rejected is reverted on the branch, with a `Q` if needed. A bug the spec already covered is recorded with the judge that let it through: it is the cycle metric ([cycle](../cycle/prd.md#the-cycle-metric)).

## The comment [#the-comment]

| Section | Holds |
|---|---|
| Summary | The scope, how many `FR`s and `NFR`s, how many edits to the spec of each kind |
| Per `FR` | Its `AC`, its test (green), its screenshot |
| Assumptions | What was assumed, where, the alternative, how it reverts, what changes if rejected; the hardest to undo first. Each as written, its ID in parentheses ([`RULE-20`](../../foundations/rules/cycle.md#rule-20)) |
| Deviations | What could not be done as written, why, the alternative, how it reverts. In the same order |
| Open findings | The advisory ones, which did not go back to `build` |
| Improvements | What the agents of every stage would improve, deduplicated, none applied ([`RULE-25`](../../foundations/rules/cycle.md#rule-25)); and each stage's work, wait and rounds, from the step events |

Budget: **3,000 tokens without screenshots**. A person reads it: it must be readable in ten minutes.
If deciding needs reading code or conversations, the comment is badly built, and `verify` is fixed.

## Outputs

| What | Status |
|---|---|
| The comment | On the change's pull request |
| One screenshot per `AC` with a screen | In `changes/<DEV>/evidence/` |
| The Walkthrough draft | In the change |
| The PRD | → `in_review`; → `accepted` at the merge |

## Judge

| Agent | Checks | Passes when |
|---|---|---|
| `verify-judge` | One lens per session, with the `judge` model | No blocking findings; every `AC` green |
| Its refuter | Tries to refute each high finding, with the `judge_confirm` model | Survived or dismissed, with the reason |

## Keep in mind

- **`verify` does not fix.** It finds and reports; fixing belongs to `build`.
- **The order is fixed: review, fix, the whole suite once, mutation last.** Every round of fixes changes the code, and a suite or a mutation run before it is repeated. A red test outside the change stops mutation before it starts, not halfway.
- **It is not the same session or model as `build`** ([`RULE-12`](../../foundations/rules/cycle.md#rule-12)).
- **A green test is a claim, not proof.** An agent can pass a test without meeting the criterion, so `verify` checks that the tests can fail.
- **The comment decides, it does not narrate.** Each item comes with what has to be decided.
- **Merging is acceptance.** In production the change ships **off for customers** until it is launched ([`ARCH-08`](../../foundations/architecture/release.md)).

## Skills, agents and tools

| Kind | Name | For | Reads | Leaves |
|---|---|---|---|---|
| Skill | `/verify` | The whole stage: splits by area and writes the comment | The task commits and the `Spec` section; the spec in scope; the tests, green | The comment on the pull request; a screenshot per `AC` with a screen; the Walkthrough draft, from the green tests' steps; the pull request ready |
| Agent | `verify-judge`, and its refuter | The judge | — | — |
| MCP | `get_context_for` · `list_ids` | Read | — | — |

## Per track

| Track | What changes |
|---|---|
| `full` | Everything |
| `fix` | Only the bug's area and its criteria. With `--urgent`, after the deploy |
| `chore` | Foundations only (security, architecture); the team's normal code review merges it |

## Sources

UAT · Definition of Done · ODD (acceptance evidence) · Spec Kit (`/converge`) · Spec Growth Engine (drift gate) · V-Model ·
OWASP ASVS · Reclee Spec (`/revisar` with a second agent) · mutation testing · ImpossibleBench (how
agents exploit tests) · Crysk (hunters per lens, a refuter, blocking decided by code), surveyed in
[`MKT-04`](../../foundations/market/agent-tooling.md) · Reclee's PR checklist (each rule from a past
correction; what lint sees is not read by hand).
