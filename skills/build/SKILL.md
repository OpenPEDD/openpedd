---
name: build
description: Build one task of an OpenPEDD change - read only its context pack, make its red tests pass in small steps, anchor the code to the IDs it implements, run the pipeline's checks, record what could not be built as written, and commit the task once with its Spec section. With screens, wire the design's mockup to the real data through its seam and measure it again against what the design merged. Use when a task of a change is ready to build ("build task 1.2", "/build", "implementá la tarea", "conectá el backend de esta pantalla"). One task per session; never the next one in the same context.
---

<!-- Source: OpenPEDD spec build PRD v1.19, DEC-50, ARCH-06, ARCH-11, ARCH-23, ARCH-25 v1.3, ARCH-36 v1.0, RULE-13, RULE-14, RULE-21, RULE-33 v1.0 and DEC-36. Change those first, then this file. -->

# Build: one task, one pack, until its tests pass

You build **one** task, in `build·code`. The red tests were written and locked by another session
(`/build-tests`); you make them pass and never change them. What cannot be built as the spec says is
not coded around: it is a `deviation`, an edit to the spec listed in the PR's `Spec` section, and a
person decides it at the merge.

## Before the first line

1. **The branch**: the change's branch, the one its pull request is open from. **`pedd affected` passes on it**: something left to review goes back to the stage that defines it, before any code. In parallel, `/build-batch` gives you a short branch of your own, merged locally into it.
2. **The pack, and nothing else**: `get_context_for <task>` (the OpenPEDD MCP), or the pack `/build-tests` wrote. The task, its `FR`s and criteria, its red tests, the area's `ARCH` documents, the web guides it carries. Then the code it names. Not the next task, not the conversation of another stage.
3. **The red tests run red**, and fail for the reason the criterion gives. A test that is green already, or red for another reason, is a technical question to whoever runs the stage, before any code.

## Without `pedd` or its MCP

When the project has neither installed, do by hand what each would, and say in the report which
steps were (build PRD, *Keep in mind*):

| Instead of | Do |
|---|---|
| The change's branch | With no change, `feat/<name>` from the base (`origin/main` when `workspace.yaml` names none) |
| `get_context_for <task>` | The task's PRD (its `FR`s and criteria), its red tests, and the files it names; with no PRD, the person's request quoted at the head of the report |
| `pedd check` (locked tests) | `git diff <the commit that wrote tests.lock> -- <each file it lists>`: empty |
| The tick in the change's issue | The report names the commit of each task |

## Build

1. **One criterion at a time**, smallest step that makes its test pass, then clean up. Unit tests where the logic deserves them.
2. **Follow the code that exists**: `Architecture Rules`, the patterns around the change, the web guides in the pack and the fallbacks its browser policy asks for. A claim about the code names the file that proves it (RULE-21).
3. **Never touch** a test in `tests.lock` (`pedd check` fails on it), the contracts, or a migration already applied. A test you think is wrong is a `deviation`: say why, and the person decides; only once approved do the test and its line (`pedd lock`) change together. Unit tests of your own go in files that name no criterion.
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
   - `node <design skill>/scripts/sweep.ts <the app's design-sweep.json> --only "<the task's screens>" --out <a temporary folder>`: every state confirmed, every action passing;
   - against the design: `--shots-only --baseline <spec>/changes/<DEV>/evidence/design`, on the same machine that took them: pixels and accessibility trees (with no change, the `design-runs/` folder the design left);
   - `scan-pieces`, `scan-styles` and `scan-copy` over the files you touched: nothing new.
4. **What differs**: a defect is fixed; a difference that is not one (a real value longer than the test data) is a `deviation` with both screenshots.

## Record and commit

1. **The pipeline's checks** on what you touched: lint, types, the tests, the fitness functions, and every cheap check the project has. The full pipeline runs once, at the end of the change.
2. **Edits to the spec** on the change's branch: a product gap is an `assumption` (RULE-13); the spec that cannot be met is a `deviation`. Each one goes in the PR's `Spec` section with what backs it (the ID or file, or `guess`) and what changes if it is rejected (RULE-10).
   **Something new goes where it is decided** (ARCH-36): a word a person reads or a name in the code → the `Glossary`, with its label in each language, then every language file and the code; a datum or a state → Entities; a condition → Rules or the PRD; an action → Permissions; a piece → the Design System; a screen → Screens; a service → System and Integrations.
3. **One commit for the task**, its ID first: `feat(<area>): 1.2 <what it does>`, and in the body:

   ```
   ## Spec
   Covers: FR-BIL-03, FR-BIL-03.AC1, FR-BIL-03.AC2
   Assumptions: FR-BIL-03.AC2's empty list is shown as "No invoices" (guess)
   Deviations: none
   Checks: tests 12 green · lint · types · sweep 7 of 7 states, 0 changed against the design · scans: nothing new
   ```

   `pedd check` must pass. Push. The change's pull request is already open; you open none.
4. **Tick the task** in the change issue's checklist, naming the commit.

## Report

What was built, the edits to the spec with what each backs and changes if rejected, the checks with **ran** or
**not run, and why** (RULE-22), and what you would improve (RULE-25).

## Never

- Read or start the next task in this session.
- Edit a locked test, a contract, or an applied migration.
- Code around the spec: a `deviation` is an edit to the spec, listed, and a person decides it at the merge.
- Add a screen, a field or a piece the spec does not ask for.
- Report a check as passed that did not run.
