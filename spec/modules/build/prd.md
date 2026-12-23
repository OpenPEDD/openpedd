---
title: build
description: Stage 4 · build·tests writes the tasks and the red tests from the criteria and locks them; build·code, in other sessions, makes them pass, one task, one pack
owner: Kevin
version: "1.21"
updated: "2026-12-22"
status: draft
---

# Stage 4 · `build`

**Mode:** delegated · **Person:** none; the definition was approved on the pull request before it starts

## What it is

Where the approved spec becomes code, **in two steps, each its own session**
([`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md)). **`build·tests`** writes the tasks and
the tests from the criteria, red, before any code, and locks them. **`build·code`** then takes **one
task, one agent, one context pack**, until the task's tests pass, and never changes a locked test: the
agent that writes the code does not grade its own exam. What cannot be done as the spec says is a `deviation`: the spec is
edited on the change branch, the edit listed in the pull request's `Spec` section with its reason,
and a person approves it at the merge ([`RULE-10`](../../foundations/rules/cycle.md#rule-10)).

## Inputs

| What | From |
|---|---|
| The approved spec in scope, with nothing left to review: `pedd affected` passes ([`ARCH-35`](../../foundations/architecture/development.md#propagation)) | `specify` |
| Its `ADR`s, sequences and data model, when it ran | `architect` |
| The winning mockup, if anything visible changes | `design` |
| Then, per task: the task with no open blockers, its context pack and its locked red tests | `build·tests` |

## Context pack

For the plan: the `FR`s, `NFR`s and `AC`s in scope, the `ADR`s, the mockups as reference,
`Delivery Pipeline` and `Architecture Rules`; budget **15,000 tokens**. For a task: its own pack,
**12,000 tokens target, 20,000 max**, plus the code the agent searches and opens to work.

## Procedure

### `build·tests`, its own session

It translates the spec and decides nothing about the product, as [plan](../plan/prd.md) details.

| Step | Does |
|---|---|
| Dependencies | A requirement whose `depends_on` is not `live` is left out, or its tasks wait blocked by it |
| Tasks | Vertical slices, hardest-first, each fitting one reviewable commit, written as a checklist in the change's issue ([`ARCH-15`](../../foundations/architecture/tracker.md#the-tasks)) |
| Empty contracts | The signatures, the endpoints and the real version of the seam, answering *not implemented* |
| Red tests | One per `AC`, **named with its ID**, at the cheapest level that proves it ([`ARCH-10`](../../foundations/architecture/testing.md)); one per contract × error × role and per cell of the permission matrix. Each is seen failing on an assertion. Then `pedd lock` writes the path and hash of each test file that names a criterion in `tests.lock`, committed with them |
| Packs | One per task ([`ENT-13`](../../foundations/domain/context-pack.md)), with the files and line ranges it touches |

`pedd check` fails on a criterion with no test named with its ID, and on a locked test that changed.

### `build·code`, one session per task

It never opens the session that wrote the tests. Each task:

0. **Runs where the workspace says**: by default, one cloud session per task, launched by `pedd` once the quota allows ([`ARCH-12`](../../foundations/architecture/running.md#where-agents-run)). **Works on the change branch**. A task run in parallel works on a short branch of its own and merges it locally into the change branch ([`ARCH-06`](../../foundations/architecture/branches.md#the-tasks-are-commits)). With screens in scope, it starts from the mockup the design left on the branch, and wires it by filling the real version of the seam, the one file its data goes through, left empty by the plan.
1. **Reads the pack**, nothing else, and **one task per session**: never the next one in the same context ([`ARCH-12`](../../foundations/architecture/running.md#keeping-the-context-small)). If something is missing to build, it is an `assumption` (product) or a technical question to whoever runs the stage (technical).
2. **Makes the tests pass in small, steady steps**, one criterion at a time, and cleans up. Unit tests are its call: where the logic deserves them, without a ritual around them.
3. **Runs the `Delivery Pipeline` checks**: lint, types, tests, fitness functions.
4. **Edits the spec where it had to**: a `deviation` when the spec cannot be met as written (with the technical reason and the alternative); an `assumption` when it had to fill a gap ([`RULE-13`](../../foundations/rules/cycle.md#rule-13)). Each is an edit to `spec/` on the change branch, added to the pull request's `Spec` section with what backs it and what changes if it is rejected.
5. **Commits the task, once, and pushes**: the task's ID first in the title (`feat(automations): 1.1 triggers`), and the **Spec** section in the body: IDs covered, deviations, assumptions, as `## Spec` and one line each, even if it says there are none. The check fails on a commit without the section ([`ARCH-11`](../../foundations/architecture/pipeline.md#nothing-left-unrecorded)). It opens no PR: the change's one pull request is already open, and it is marked ready when `verify` passes ([`ARCH-06`](../../foundations/architecture/branches.md)).
6. **Ticks the task** in the change issue's checklist when its commit is pushed, naming the commit ([`ARCH-15`](../../foundations/architecture/tracker.md#the-tasks)).

## With screens [#with-screens]

The design left screens measured in every state ([`ARCH-25`](../../foundations/architecture/screen-checks.md)).
Wiring them keeps that, measured again:

| Step | Does |
|---|---|
| **The seam** | The body of the one file the mockup's data goes through becomes the real calls; its interface stays. In development the menu and its URL still reach every state through it: a forced state is answered before the real read, which a test of the seam proves |
| **Every state, still** | The sweep over the task's screens, on the `Test Data` seeded in development: every state confirmed, every action of the plan passing, each slow load and watched action holding still ([`RULE-48`](../../foundations/rules/stability.md#rule-48), [`RULE-49`](../../foundations/rules/stability.md#rule-49)) |
| **Against the design** | The same screenshots and accessibility trees compared with the ones the design left, on the same machine; `scan-pieces`, `scan-styles` and `scan-copy` over the files touched, with nothing new |
| **What differs** | A difference that is a defect is fixed. One that is not (a real value longer than the test data) is a `deviation`, with both screenshots |

The commit's Spec section names the checks and their results, or each one *not run*, and why.

## When findings come back [#when-findings-come-back]

`verify`'s blocking findings, and the judges' in CI, come back as tasks. `/build-findings` takes them
one at a time:

| The finding is | The agent |
|---|---|
| Real, and fixable in the code | Fixes it, test first, on the change branch, and answers the finding with the commit. No PR of its own |
| Wrong | Answers why, citing the code ([`RULE-21`](../../foundations/rules/cycle.md#rule-21)); the finding goes back to the refuter, never closed by the agent |
| Real, but the spec or the architecture is what is wrong | **Stops on that finding**: edits the spec as a `deviation`, with the alternative, listed in the `Spec` section; a person decides it at the merge. It does not fix around the spec |

Every finding gets an answer in its thread; one left unanswered keeps the check red.

## Outputs

| What | Anchored to |
|---|---|
| The tasks, a checklist in the change's issue | Their `FR` / `NFR` |
| Red tests and `tests.lock`, from `build·tests`; green from `build·code` | Each named with its `AC`'s ID |
| One commit per task on the change branch, with its Spec section | The task's IDs |
| `deviation` and `assumption` edits to the spec | Listed in the pull request's `Spec` section |
| The PRD | → `building` |

## Judge

The task's tests, the `Delivery Pipeline` checks, and `pedd check`, which fails on a criterion with no
test named with its ID and on a locked test that changed. There is no agent judge here: the product judge is `verify`. Passes when
everything is green.

## Keep in mind

- **The tests written at the start are not touched** once locked: `pedd check` fails on a locked file whose hash changed. If a test is wrong, it is a `deviation` explaining why: the test and its line in `tests.lock` (`pedd lock` again) change together, listed in the `Spec` section, and a person approves it at the merge. Unit tests of its own go in files that name no criterion.
- **Time is a parameter.** Code that depends on the time takes the clock as an input, never reads it inside; its tests cover a daylight-saving change and another time zone.
- **Make the rule pass, not the example.** Code that answers a test's exact data instead of what the criterion says fails in `verify`.
- **Contracts are not touched.** The agent works inside them.
- **A flag goes at the entry points and in the contract**: route, menu, assistant tool. Hiding a screen is not enough ([`ARCH-09`](../../foundations/architecture/flags.md)).
- **A migration works with the previous version of the code and the next** ([`ARCH-08`](../../foundations/architecture/release.md#migrations)).
- **A technical question goes to whoever runs the stage; a product question is assumed.** The person who defines is not in the middle.
- **Without `pedd` or its MCP installed**, the agent does by hand what each would: the branch by [`ARCH-06`](../../foundations/architecture/branches.md)'s names, cut from the base; the pack from the task's PRD and the files it names; each edit to the spec listed in the pull request's `Spec` section; the commit's Spec section as it is. The report says which were done by hand.
- **Only the irreversible or the costly stops the work** ([`RULE-14`](../../foundations/rules/cycle.md#rule-14)): a migration that deletes data, a charge, a real email.
- **Integrations are tested against each provider's sandbox**, from `Integrations`.
- **Web platform code follows the guides in the pack**, with the fallbacks the pinned browser policy asks for, and the commit's Spec section names each guide applied. The agent does not search for more guides: one that is missing is a technical question ([`DEC-36`](../../decisions/DEC-36-modern-web-guidance.md)).

## Skills, agents and tools

| Kind | Name | For | Reads | Leaves |
|---|---|---|---|---|
| Skill | `/build-tests` | `build·tests`, its own session | The approved spec in scope, the `ADR`s and the mockups | The checklist in the change's issue, the red tests and `tests.lock`, a pack per task |
| Skill | `/build` | `build·code`: one whole task | One task's context pack and its locked red tests | The code; the tests green; the task's commit with its Spec section, pushed; `deviation` and `assumption` edits to the spec, listed |
| Skill | `/build-batch` | Several tasks with no dependencies between them and no file in common, each in its own session | The tasks with no blockers between them | One session per task, each on a short branch merged locally into the change branch; no PR |
| Skill | `/build-findings` | The findings that came back: fix, answer or stop ([above](#when-findings-come-back)) | The findings that came back, one at a time | A fix with its test, an answer that cites the code or the measurement, or a `deviation` |
| MCP | `get_context_for` · the tracker's MCP | The pack, and ticking the task. Statuses move from the PRs ([`ARCH-15`](../../foundations/architecture/tracker.md#what-moves-a-status)) | — | — |

## Per track

| Track | What changes |
|---|---|
| `full` | Everything |
| `fix` | One task: the test that reproduces the bug, red and locked; then the fix, in another session. With `--urgent`, it deploys before `verify`. If the spec did not cover it, it is not a `fix`: it is a `full` |
| `chore` | No product IDs and no edits to the spec. The pipeline checks still run |

## Sources

TDD · INVEST · ODD (contracts are not changed) · OpenSpec (`/opsx:apply`) · Spec Kit (`/tasks`, `/implement`) · Reclee
Spec (the Spec section, now per task commit) · Crysk (`crysk-loop`: fix, answer each thread, stop on design),
surveyed in [`MKT-04`](../../foundations/market/agent-tooling.md) · Google Chrome's
`modern-web-guidance` (guides read from the pack), surveyed in [`MKT-20`](../../foundations/market/web-guidance.md).
