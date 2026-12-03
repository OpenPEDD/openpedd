---
title: build
description: Stage 5 · One agent, one task, one context pack, until its tests pass
owner: Kevin
version: "1.18"
updated: "2026-12-03"
status: draft
---

# Stage 5 · `build`

**Mode:** delegated · **Gate:** none

## What it is

Where a task becomes code. **One agent, one task, one context pack.** It works until the task's tests
pass. What cannot be done as the spec says is not fixed in the spec: it becomes a `deviation`, and a
person decides it in `accept`.

## Inputs

| What | From |
|---|---|
| **One** tracker task with no open blockers | `plan` |
| Its context pack | `plan` |
| Its red tests | `plan` |

## Context pack

The task's, built by `plan`. Budget: **12,000 tokens target, 20,000 max**, plus the code the agent
opens to work.

## Procedure

0. **Runs where the workspace says**: by default, one cloud session per task, launched by `pedd` once the quota allows ([`ARCH-12`](../../foundations/architecture/running.md#where-agents-run)). **Works on the implementation branch**, `impl/{slug}`: `pedd branch implementation <change>` cuts it from the change branch the first time and returns it after. A task run in parallel works on a short branch of its own and merges it locally into the implementation branch ([`ARCH-06`](../../foundations/architecture/branches.md#the-tasks-are-commits)). With screens in scope, it starts from the mockup the design merged, and wires it by filling the real version of the seam, the one file its data goes through, which `plan` left empty.
1. **Reads the pack**, nothing else, and **one task per session**: never the next one in the same context ([`ARCH-12`](../../foundations/architecture/running.md#keeping-the-context-small)). If something is missing to build, it is an `assumption` (product) or a technical question to whoever runs the stage (technical).
2. **Makes the tests pass in small, steady steps**, one criterion at a time, and cleans up. Unit tests are its call: where the logic deserves them, without a ritual around them.
3. **Anchors the code** to the IDs it implements: `@spec FR-VEW-01@<hash>`, or a line in `spec.lock`.
4. **Runs the `Delivery Pipeline` checks**: lint, types, tests, fitness functions.
5. **Records deltas** ([`ENT-07`](../../foundations/domain/delta.md)): a `deviation` when the spec cannot be met as written (with the technical reason and the alternative); an `assumption` when it had to fill a gap. Each says what backs it and what changes if it is rejected; `pedd` weighs it ([`ARCH-23`](../../foundations/architecture/weight.md)).
6. **Commits the task, once, and pushes**: the task's ID first in the title (`feat(automations): 1.1 triggers`), and the **Spec** section in the body: IDs covered, deviations, assumptions, as `## Spec` and one line each, even if it says there are none. `pedd records <change> commit` fails if the section and the task's deltas do not match ([`ARCH-11`](../../foundations/architecture/pipeline.md#nothing-left-unrecorded)). It opens no PR: the first push opens the implementation PR as a draft, and it is marked ready when `verify` passes ([`ARCH-06`](../../foundations/architecture/branches.md)).
7. **Ticks the task** in the implementation sub-issue's checklist when its commit is pushed, naming the commit ([`ARCH-15`](../../foundations/architecture/tracker.md#the-tasks)).

## With screens [#with-screens]

The design merged screens measured in every state ([`ARCH-25`](../../foundations/architecture/screen-checks.md)).
Wiring them keeps that, measured again:

| Step | Does |
|---|---|
| **The seam** | The body of the one file the mockup's data goes through becomes the real calls; its interface stays. In development the menu and its URL still reach every state through it: a forced state is answered before the real read, which a test of the seam proves |
| **Every state, still** | The sweep over the task's screens, on the `Test Data` seeded in development: every state confirmed, every action of the plan passing, each slow load and watched action holding still ([`RULE-48`](../../foundations/rules/stability.md#rule-48), [`RULE-49`](../../foundations/rules/stability.md#rule-49)) |
| **Against the design** | The same screenshots and accessibility trees compared with the ones the design merged, on the same machine; `scan-pieces`, `scan-styles` and `scan-copy` over the files touched, with nothing new |
| **What differs** | A difference that is a defect is fixed. One that is not (a real value longer than the test data) is a `deviation`, with both screenshots |

The commit's Spec section names the checks and their results, or each one *not run*, and why.

## When findings come back [#when-findings-come-back]

`verify`'s blocking findings, and the judges' in CI, come back as tasks. `/build-findings` takes them
one at a time:

| The finding is | The agent |
|---|---|
| Real, and fixable in the code | Fixes it, test first, on the implementation branch, and answers the finding with the commit. No PR of its own |
| Wrong | Answers why, citing the code ([`RULE-21`](../../foundations/rules/cycle.md#rule-21)); the finding goes back to `confirm-judge`, never closed by the agent |
| Real, but the spec or the architecture is what is wrong | **Stops on that finding**: records a `deviation` with the alternative, and a person decides it in `accept`. It does not fix around the spec |

Every finding gets an answer in its thread; one left unanswered keeps the check red.

## Outputs

| What | Anchored to |
|---|---|
| One commit per task on the implementation branch, with its Spec section | The task's IDs |
| Anchored code | `@spec` or `spec.lock` |
| Green tests | The ones from `plan`, unchanged |
| `deviation` and `assumption` deltas | In the change |

## Judge

The task's tests and the `Delivery Pipeline` checks. There is no agent judge here: the product judge
is `verify`. Passes when everything is green.

## Keep in mind

- **The tests from `plan` are not touched**, and the pipeline rejects a commit or a PR that touches them. If a test is wrong, it is a `deviation` explaining why, and the test and its line in `tests.lock` change only if `accept` decides so.
- **Time is a parameter.** Code that depends on the time takes the clock as an input, never reads it inside; its tests cover a daylight-saving change and another time zone.
- **Make the rule pass, not the example.** Code that answers a test's exact data instead of what the criterion says fails in `verify`.
- **Contracts are not touched.** The agent works inside them.
- **A flag goes at the entry points and in the contract**: route, menu, assistant tool. Hiding a screen is not enough ([`ARCH-09`](../../foundations/architecture/flags.md)).
- **A migration works with the previous version of the code and the next** ([`ARCH-08`](../../foundations/architecture/release.md#migrations)).
- **A technical question goes to whoever runs the stage; a product question is assumed.** The person who defines is not in the middle.
- **Without `pedd` or its MCP installed**, the agent does by hand what each would: the branch by [`ARCH-06`](../../foundations/architecture/branches.md)'s names, cut from the base; the pack from the task's PRD and the files it names; each delta as a file in `changes/<CHG>/deltas/`; the commit's Spec section as it is. The report says which were done by hand.
- **Only the irreversible or the costly stops the work** ([`RULE-14`](../../foundations/rules/cycle.md#rule-14)): a migration that deletes data, a charge, a real email.
- **Integrations are tested against each provider's sandbox**, from `Integrations`.
- **Web platform code follows the guides in the pack**, with the fallbacks the pinned browser policy asks for, and the commit's Spec section names each guide applied. The agent does not search for more guides: one that is missing is a technical question ([`DEC-36`](../../decisions/DEC-36-modern-web-guidance.md)).

## Skills, agents and tools

| Kind | Name | For | Reads | Leaves |
|---|---|---|---|---|
| Skill | `/build` | One whole task | One task's context pack and its red tests | Anchored code; the tests green; the task's commit with its Spec section, pushed; `deviation` and `assumption` deltas |
| Skill | `/build-batch` | Several tasks with no dependencies between them and no file in common, each in its own session | The tasks with no blockers between them | One session per task, each on a short branch merged locally into the implementation branch; no PR |
| Skill | `/build-findings` | The findings that came back: fix, answer or stop ([above](#when-findings-come-back)) | The findings that came back, one at a time | A fix with its test, an answer that cites the code or the measurement, or a `deviation` |
| MCP | `get_context_for` · `propose_delta` · the tracker's MCP | The pack, the deltas, and ticking the task. Statuses move from the PRs ([`ARCH-15`](../../foundations/architecture/tracker.md#what-moves-a-status)) | — | — |

## Per track

| Track | What changes |
|---|---|
| `full` · `story` | Everything |
| `fix` · `hotfix` | First writes the test that reproduces the bug, red; then fixes it. If the spec did not cover it, it is not a `fix`: it is a `story` |
| `chore` | No product IDs and no deltas. The pipeline checks still run |

## Sources

TDD · ODD (contracts are not changed) · OpenSpec (`/opsx:apply`) · Spec Kit (`/implement`) · Reclee
Spec (the Spec section, now per task commit) · Crysk (`crysk-loop`: fix, answer each thread, stop on design),
surveyed in [`MKT-04`](../../foundations/market/agent-tooling.md) · Google Chrome's
`modern-web-guidance` (guides read from the pack), surveyed in [`MKT-20`](../../foundations/market/web-guidance.md).
