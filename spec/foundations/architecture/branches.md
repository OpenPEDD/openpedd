---
title: Branches and tasks
description: ARCH-06 · The one branch and one pull request of each change, its tasks as commits, and its issue in the tracker
owner: Kevin
version: "1.10"
updated: "2026-12-03"
---

# ARCH-06 · Branches and tasks

Every change gets **one branch**, cut from the base, and **one pull request** to it
([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)). Everything the change needs (the edit to the spec,
the mockup, the tests, the code) is a commit on that branch. **Only the finished change reaches the
base**, once, when a person merges it.

```
dev ───────────────────────────────────────────────────────────●── merge, after verify
  └─ feat/automations ── spec ── mockup ── tests ── 1.1 ── … ── fixes ─┘
       PR opened by specify   definition approved      verify's comment
       Spec section: every edit to spec/, each with its reason
```

## The branch

| Branch | Cut from | Holds | Merges into | When |
|---|---|---|---|---|
| **Change branch**: `feat/automations` | The base (`dev`) | The whole change: its definition, the PRD or its edit, the `ADR`s, the mockup, the tests red, **one commit per task**, then every fix of the review and `verify` | The base, through **one PR** | When a person reads `verify`'s findings in the PR and merges |
| **Edit branch**: `edit/CHG-031-1` | The change branch of an `agreed` request | One edit to its definition ([`ARCH-21`](requests.md#edit-branch)) | The change branch, through its own PR | When the builder merges it |

The prefix of the change branch follows the track: `feat/` for `full`, `fix/`, `chore/`. A
`fix --urgent` is cut from production and merges there and back into the base ([`ARCH-08`](release.md)).

## The pull request [#the-pull-request-to-the-base]

1. **`specify` opens it as a draft** with the definition. Its `Spec` section lists every edit to `spec/`, each with its reason ([`RULE-10`](../rules/cycle.md#rule-10)).
2. **A person approves the definition on the PR** before `build` starts.
3. `design`, `build` and `verify` push to the same branch. An edit any of them makes to the spec is added to the `Spec` section; an edit the section does not list fails the check.
4. Before `verify`, **the base is fetched by name and merged into the change branch**, and conflicts are solved there, never on the base. The pipeline runs again on the result.
5. `verify` leaves its findings as a comment on the PR and marks it ready. **A person reads them, tries the change on its preview, and merges, or sends it back.**

From the base to production is a promotion, through the project's environments ([`ARCH-08`](release.md)).

## The tasks are commits [#the-tasks-are-commits]

**Each task is one commit on the change branch**: the task's ID first in the title
(`feat(automations): 1.1 triggers`), its **Spec** section in the body, the local gates green before it
([`ARCH-11`](pipeline.md#nothing-left-unrecorded)), pushed at once, and ticked in the checklist with the
commit ([`ARCH-15`](tracker.md#the-tasks)). The review and `verify`'s fixes are commits too.

**Tasks in parallel**, which never touch the same files ([`ARCH-04`](agents.md#how-agents-work)), each
work on a short branch, `feat/automations--1.2`, that never opens a PR. Done, the session **merges it
locally** into the change branch, solves any conflict, and pushes; a refused push is fetched and
merged again.

## A request [#a-request]

**When a client asks for something, the change branch is cut from the base at once**, holding only its
definition. How it is numbered, edited once agreed, renamed at approval and dropped is
[`ARCH-21`](requests.md).

## Creating a branch [#creating-a-branch]

**Where a branch is cut from is never chosen by an agent.** One command creates every work branch,
and CI refuses one cut from anywhere else.

| Piece | Does |
|---|---|
| **`pedd branch <issue>`**, also as `/branch` | Reads the tracker and the change: a change or a request is cut from the base, numbered as [`ARCH-21`](requests.md#numbering) says; an edit branch from its change branch. A change branch that exists is returned as it is. It names it by `branches` in `workspace.yaml`, pushes it, and prints it |
| **The branch check** in the CI action ([`ARCH-13`](review.md#the-judges-in-ci)) | Fails a PR whose target or merge-base does not match the table [above](#the-branch), and prints the `pedd branch` command that fixes it |
| **A permission rule** installed by `pedd install` | Denies agents `git checkout -b`, `git switch -c` and `git branch <name>` for work branches; they run `pedd branch` ([`ARCH-12`](running.md#keeping-the-context-small)). A task's short branch is cut by `pedd` |

The check is what guarantees it; the command and the rule keep it from going red.

## The tracker

The change is one issue; its tasks are a checklist in it ([`ARCH-15`](tracker.md)). The PR names the
issue with a non-closing word.

## Configuration

```yaml
# workspace.yaml
branches:
  base: dev                    # where finished changes land
  change: "{prefix}/{slug}"    # feat/, fix/ or chore/, by track; its tasks are commits
  edit: "edit/{change}-{n}"    # one per edit to an agreed request
```

## Rules

| Rule | Why |
|---|---|
| Nothing reaches the base before a person merges after `verify` | The base is always something a person accepted |
| **One branch and one PR per change**; a task is a commit titled with its ID | A PR is a review; a task is not one ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)) |
| The base is merged into the change branch before `verify` | Conflicts are found on the branch that caused them |
| Every task commit and the PR carry their **Spec** section | It is how a person sees each edit to the spec, and the history is git ([`DEC-49`](../../decisions/DEC-49-lean-records.md)) |
