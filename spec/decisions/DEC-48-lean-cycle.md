---
title: "DEC-48 · Four stages, three judges, three tracks, one PR per change"
description: specify takes map and architect, build takes plan, verify takes accept; publish and measure become optional; judges spec, design and verify; tracks full, fix and chore
owner: Kevin
version: "1.1"
updated: "2026-12-03"
---

# DEC-48 · Four stages, three judges, three tracks, one PR per change

**Date:** 2026-12-03 · **Superseded in part by:** [`DEC-50`](DEC-50-architect-and-locked-tests.md): `architect` is again a stage, run when the change needs it, and `build` writes its tests and its code in two sessions

| Was | Now | Why |
|---|---|---|
| `map` | A mode of `specify` (`/specify --map`, `--business`) | Reading what exists is the start of defining it; same person, same session |
| `architect`, `guided` or `delegated` | Inside `specify`: an `ADR` when a choice with real options comes up | A stage with its own branch, report and gate for decisions a small team takes in minutes |
| `plan` | The start of `build`: tasks and the tests from the criteria, red, before code | The agent that builds needs them in the same session; a separate gate added a wait and a PR |
| `accept` | The end of `verify`: a person reads its findings in the PR and merges or not | Same moment, same document |
| `publish` · `measure` | Optional, off until a product has outside users or a metric to review | Nothing to publish or measure in an MVP |
| `specify` · `design` · `build` · `verify` | Kept | Define, see it, build it, check it against the definition |

| Judge was | Now | Why |
|---|---|---|
| `cold-read-judge` · `prd-judge` | One `spec-judge` | Both read the same PRD for the same thing: nothing left to guess |
| `design-judge` | Kept | Built, and design stays |
| `verify-judge` · `confirm-judge` | Kept as one review: hunters by lens, a refuter | The refuter is what keeps false alarms low |
| `analyze-judge` | A check in `pedd check`: each criterion has a test named with its ID | A script answers it; a model costs more and can be wrong |
| `map-judge` · `architecture-judge` · `freshness-judge` | Gone | Their stages or their artifacts left |

| Track was | Now | Why |
|---|---|---|
| `full` · `story` · `cover` | `full`: anything that changes the spec | A story was a small `full`; a cover adds criteria and tests with no code |
| `fix` · `hotfix` | `fix`; `--urgent` deploys first and verifies after | The same work in another order |
| `chore` | Kept | Technical work with no product ID |

**One branch and one PR per change** ([`ARCH-06`](../foundations/architecture/branches.md)). A person intervenes twice: approving the definition on the PR
before `build`, and merging after `verify`; in `design`, picking the mockup in the session.

**Why:** each stage, judge and gate is a wait and a thing to keep working. A small team needs the four
moments where a person or a check changes the outcome.
