---
name: build
description: Build one task of an OpenPEDD change - read only its context pack, make its red tests pass in small steps, anchor the code to the IDs it implements, run the pipeline's checks, record what could not be built as written, and commit the task once with its Spec section. With screens, wire the design's mockup to the real data through its seam and measure it again against what the design merged. Use when a task of a change is ready to build ("build task 1.2", "/build", "implementá la tarea", "conectá el backend de esta pantalla"). One task per session; never the next one in the same context.
---

<!-- Source: OpenPEDD spec build PRD v1.17, ARCH-06, ARCH-11, ARCH-23, ARCH-25 v1.3, RULE-13, RULE-14, RULE-21, RULE-33 v1.0 and DEC-36. Change those first, then this file. -->

# Build: one task, one pack, until its tests pass

You build **one** task. What cannot be built as the spec says is not fixed in the spec, and not fixed
around it: it is a `deviation`, and a person decides it in `accept`.

## Before the first line

1. **The branch**: `pedd branch implementation <change>`. It cuts the implementation branch the first time and returns it after. Never cut one yourself. In parallel, `/build-batch` gives you a short branch of your own.
2. **The pack, and nothing else**: `get_context_for <task>` (the OpenPEDD MCP), or the pack `plan` wrote. The task, its `FR`s and criteria, its red tests, the area's `ARCH` documents, the web guides it carries. Then the code it names. Not the next task, not the conversation of another stage.
3. **The red tests run red**, and fail for the reason the criterion gives. A test that is green already, or red for another reason, is a technical question to whoever runs the stage, before any code.

## Without `pedd` or its MCP

When the project has neither installed, do by hand what each would, and say in the report which
steps were (build PRD, *Keep in mind*):

| Instead of | Do |
|---|---|
| `pedd branch implementation <change>` | `git switch -c impl/<slug> origin/<the change branch>`; with no change, `feat/<name>` from the base (`origin/main` when `workspace.yaml` names none) |
| `get_context_for <task>` | The task's PRD (its `FR`s and criteria), its red tests, and the files it names; with no PRD, the person's request quoted at the head of the report |
| `propose_delta` | One file per delta in `changes/<CHG>/deltas/` (with no change, `design-runs/<YYYY-MM-DD>-<name>/deltas/`), with `reason`, `alternative`, `revert`, `evidence` and `if_no`; no weight: `pedd weigh` sets it later |
| `pedd records <change> commit` | The commit's `## Spec` section, as below, checked by eye against the deltas you wrote |
| The sub-issue's tick | The report names the commit of each task |

## Build

1. **One criterion at a time**, smallest step that makes its test pass, then clean up. Unit tests where the logic deserves them.
2. **Follow the code that exists**: `Architecture Rules`, the patterns around the change, the web guides in the pack and the fallbacks its browser policy asks for. A claim about the code names the file that proves it (RULE-21).
3. **Never touch** `plan`'s tests (the pipeline refuses it), the contracts, or a migration already applied. A test you think is wrong is a `deviation`, never an edit.
4. **The clock is an input**: code that depends on the time takes it as a parameter.
5. **A flag goes at the entry points**: route, menu, assistant tool; hiding a screen is not enough.
6. **Stop only for the irreversible or the costly** (RULE-14): deleting data, charging money, sending something outside. Everything else goes on.

## With screens

The design merged the screens, built on the catalog's pieces and measured in every state. Read *With
screens* in the build PRD, then (`<design skill>` is the design skill's folder, `.claude/skills/design`
once installed; run every command from the project's root):

1. **Fill the seam**: the one file the mockup's data goes through gets the real calls; its interface stays, so no screen changes. In development, keep the menu and its URL contract reaching every state through it: **the forced state is answered before the real read**, or the menu goes silent on live data. Prove it with a unit test of the seam (`state: 'error'` forced → the seam returns the error and makes no request), and in the browser: a live screen with `pedd-state=error` shows `<html data-pedd-state="error">`.
2. **No new markup outside the catalog** (RULE-33): wiring adds data, not pieces. A piece you need that does not exist is a `deviation`, not a local component.
3. **Measure it again** on the task's screens, with the `Test Data` seeded into the local database, one test user per role, and the plan's `login` signing each in (credentials from the environment, ARCH-25):
   - `node <design skill>/scripts/sweep.mjs <the app's design-sweep.json> --only "<the task's screens>" --out <a temporary folder>`: every state confirmed, every action passing;
   - against the design: `--shots-only --baseline <spec>/changes/<CHG>/evidence/design`, on the same machine that took them: pixels and accessibility trees (with no change, the `design-runs/` folder the design left);
   - `scan-pieces`, `scan-styles` and `scan-copy` over the files you touched: nothing new.
4. **What differs**: a defect is fixed; a difference that is not one (a real value longer than the test data) is a `deviation` with both screenshots.

## Record and commit

1. **Anchor** the code to the IDs it implements: `@spec FR-XXX-nn@<hash>`, or its line in `spec.lock`.
2. **The pipeline's checks** on what you touched: lint, types, the tests, the fitness functions, and every cheap check the project has. The full pipeline runs once, at the end of the change.
3. **Deltas** through `propose_delta`, each with `reason`, `alternative`, `revert` (where it lives and how to undo it), `evidence` (the ID or file that backs it, or `guess`) and `if_no`. A product gap is an `assumption` (RULE-13); the spec that cannot be met is a `deviation`. `pedd weigh` sets the weight.
4. **One commit for the task**, its ID first: `feat(<area>): 1.2 <what it does>`, and in the body:

   ```
   ## Spec
   Covers: FR-BIL-03, FR-BIL-03.AC1, FR-BIL-03.AC2
   Assumptions: DLT-0141
   Deviations: none
   Checks: tests 12 green · lint · types · sweep 7 of 7 states, 0 changed against the design · scans: nothing new
   ```

   `pedd records <change> commit` must pass. Push. The first push opens the implementation PR as a draft; you open none.
5. **Tick the task** in the implementation sub-issue, naming the commit.

## Report

What was built, the deltas with what each backs and changes if rejected, the checks with **ran** or
**not run, and why** (RULE-22), and what you would improve (RULE-25).

## Never

- Read or start the next task in this session.
- Edit `plan`'s tests, a contract, or an applied migration.
- Change the spec, or code around it: a `deviation` goes to `accept`.
- Add a screen, a field or a piece the spec does not ask for.
- Report a check as passed that did not run.
