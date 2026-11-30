---
name: build-findings
description: Take the findings that came back to an OpenPEDD change from verify or the judges in CI, one at a time - fix the real ones with a test first, answer the wrong ones citing the code or a measurement, and stop on the ones where the spec is what is wrong - answering every finding in its thread. Use when verify or a CI judge left findings on the implementation PR ("fix the findings", "/build-findings", "resolvé lo que marcó verify").
---

<!-- Source: OpenPEDD spec build PRD v1.17 (when findings come back), ARCH-13, ARCH-14 v1.4, ARCH-25 v1.3, RULE-21 and RULE-22. Change those first, then this file. -->

# Build findings: fix, answer, or stop

The findings come back as tasks. **Take them one at a time, in order of severity, and answer every one
in its thread**: one left unanswered keeps the check red.

## Each finding

Read it as it is written, with its lens and the line it points at. Then decide which it is:

| The finding is | You |
|---|---|
| **Real, and fixable in the code** | Write the test that reproduces it, red; fix it; the test goes green. Commit on the implementation branch (`fix(<area>): <the finding, as a sentence>`, its Spec section naming the finding) and answer the thread with the commit. No PR of your own |
| **Wrong** | Answer why, citing the code that proves it (`file:line`, RULE-21), or the measurement. The finding goes back to `confirm-judge`; you never close it |
| **Real, but the spec or the architecture is what is wrong** | Stop on that finding: a `deviation` with the alternative, and the thread says so. A person decides it in `accept`. Do not fix around the spec |

## An interface finding

It names where (screen, state, width, theme, element), the source it breaks and who it stops
(ARCH-14). Fix it at its cause: the token when a token fails, the catalog piece when a piece does, the
seam when data does. Then **measure it again where it was found** and answer with the numbers:
`page-check` or the sweep at that screen, state, width and theme, before and after. One cause fixed
closes every finding it caused; list them in the answer. A finding that is on the base too, measured
there the same way, is marked `predates` (ARCH-14): answer it with both measurements; it becomes a
proposed `fix` change, not a commit on this branch.

## Report

Each finding with what you did (the commit, the answer, or the deviation), the checks you ran and the
ones you could not (RULE-22), and what you would improve (RULE-25).

## Never

- Close a finding yourself, or leave one without an answer.
- Edit `plan`'s tests to make a finding pass.
- Fix around the spec when the spec is what is wrong.
- Answer "fixed" without the commit, or "not a problem" without the code or the measurement.
