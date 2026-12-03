---
name: build-tests
description: The first step of an OpenPEDD change's build, in its own session - turn the approved spec into tasks, empty contracts and one red test per acceptance criterion, named with its ID, then lock them with pedd lock so the session that writes the code cannot change them. Use when a change's definition is approved and build starts ("/build-tests", "escribí los tests de este cambio", "armá el plan y los tests en rojo"). Never write the code in this session.
---

<!-- Source: OpenPEDD spec build PRD v1.19 (build·tests), plan PRD, DEC-50, ARCH-10, RULE-13 and RULE-21. Change those first, then this file. -->

# Build · tests: the exam, written before the code

You write what the code will be judged by, and nothing else. **Another session writes the code**, and
it cannot change what you lock: the agent that writes the code does not grade its own exam.

## Read

The approved spec in scope on the change's branch: its `FR`s, `NFR`s and criteria, the permission
matrix, the contracts; the `ADR`s, sequences and data model if `architect` ran; the winning mockup.
A gap in the product is an `assumption`, edited on the branch and listed in the PR's `Spec` section
(RULE-13); never decided in a test.

## Write

| Step | Does |
|---|---|
| Tasks | Vertical slices, hardest-first, each one reviewable commit, as a checklist in the change's issue |
| Empty contracts | The signatures, endpoints and the real seam, answering *not implemented* |
| Red tests | One per criterion, **named with its ID** (`FR-BIL-03.AC2: ...`), at the cheapest level that proves it; one per contract × error × role, and per cell of the permission matrix |
| Red, for the right reason | Run each: it fails **on an assertion** the criterion states, not on an import or a typo |
| Packs | One per task: the task, its criteria, its tests, the files and line ranges it touches |

**A test proves the rule, not the example.** It fails when the behavior the criterion describes breaks,
not only when the code throws; it would catch code that answers the example's exact data.

## Lock

1. `pedd lock`: every test file that names a criterion, with its hash, in `tests.lock`.
2. `pedd check`: no criterion of a requirement being built without its test.
3. One commit with the tests, the empty contracts and `tests.lock`; push.

Without `pedd`: write `tests.lock` as `<sha256 of the file, line endings \n>  <path>` per file, and say
in the report it was done by hand.

## Report

The tasks, each criterion with its test, each test seen red and why, the assumptions listed, and every
check as **ran** or **not run, and why** (RULE-22).

## Never

- Write the code, or start the first task, in this session.
- Write a test that passes before the code exists.
- Decide something about the product in a test: it is an `assumption`, listed.
