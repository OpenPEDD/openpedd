---
name: build-batch
description: Build several tasks of an OpenPEDD change at once - only those with no blocker between them and no file in common - one session per task, each running /build on a short branch of its own, merged locally into the implementation branch in order. Use when a change has several independent tasks ready ("build the batch", "/build-batch", "corré las tareas en paralelo"). Opens no PR.
---

<!-- Source: OpenPEDD spec build PRD v1.16, ARCH-04, ARCH-06, ARCH-12 and RULE-24. Change those first, then this file. -->

# Build batch: independent tasks, one session each

**Whatever coordinates is not a model** (RULE-24): `pedd` launches one session per task when it runs
the stage. Without it, you coordinate by these steps, and each task is built by `/build` in a session
of its own, never in yours.

## 1. Pick the batch

From the implementation sub-issue's checklist, the tasks that are ready:

| A task enters the batch when | Checked by |
|---|---|
| None of its blockers is open | The tracker, and the task's `blocked by` |
| **No file in common** with any other task of the batch | The files each task's pack names, and the files its tests touch. A shared file (translations) is allowed only when each task touches its own keys |
| It does not change a contract, a schema or a migration another task reads | The packs |

A task that fails a row waits for the next batch. Say which, and why.

## 2. Launch

For each task: a short branch from the implementation branch (`pedd branch` cuts it when it runs the
stage), and **one session** with `/build` and that task's pack. As many at once as `runners.build.parallel`
in `workspace.yaml` allows, never more.

## 3. Merge, in order

As each session reports green and its commit carries its Spec section:

1. Merge its short branch **locally** into the implementation branch, in the order the plan gives the tasks.
2. Run the tests of what it touched, on the merged result. A conflict or a red that only appears together stops the batch: report both tasks and the file, and build the second one again on top of the first.
3. Push the implementation branch once the batch is merged; the draft PR updates. No PR per task.

## Report

One line per task: built (its commit), waiting (and why), or stopped (and where). Then each session's
deltas and unrun checks, as they reported them.

## Never

- Put two tasks that share a file in one batch, or run more sessions than the workspace allows.
- Build a task in your own session.
- Open a PR for a task, or push a short branch to the remote as a work branch.
