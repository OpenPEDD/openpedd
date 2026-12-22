---
title: Change
description: ENT-06 · One unit of work moving through the cycle, on one branch and one pull request
owner: Kevin
version: "1.10"
updated: "2026-12-22"
---

# ENT-06 · Change

A change is **one unit of work** going through the cycle: a new PRD, a user story, a fix. It has **one
branch and one pull request** to the base ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)), and lives
in `changes/<DEV-nnn>/` on that branch. A client's [request](request.md) comes
before it, and brings one or several once it is taken ([`DEC-77`](../../decisions/DEC-77-requests-apart.md)).

| Field | What it holds |
|---|---|
| `id` | `DEV-nnn`, one code for every kind of work: the type is `track`, so the code stays if the type changes. Changes made before [`DEC-60`](../../decisions/DEC-60-names-and-code.md) keep their `CHG-nnn`. The highest found plus one, when its branch is cut ([`ARCH-21`](../architecture/requests.md#numbering)) |
| `track` | `full`, `fix` or `chore` ([`ENT-11`](track.md)) |
| `story` | The originating issue in the tracker: `REC-412` |
| `branch` | Its branch, cut from the base when the request is taken, or the work starts: `feat/automations` ([`ARCH-06`](../architecture/branches.md)) |
| `origin` | Where it came from, in `definition.md`: a request, an issue, a review ([`ARCH-35`](../architecture/development.md#origin)) |
| `definition.md` | What was asked for, copied from the request, before `specify` writes it ([`ARCH-18`](../architecture/definition.md#the-conversation)) |
| `scope` | The IDs it touches |
| `pull_request` | Its one pull request to the base. Its `Spec` section lists every edit to `spec/`, each with its reason ([`RULE-10`](../rules/cycle.md#rule-10)); its description and `verify`'s comment are what the person reads before merging |
| `evidence/` | The screenshot of each `AC`, from `verify` |

| State | Is |
|---|---|
| `requested` | The branch holds only `definition.md`, `draft`, `confirmed` or `agreed` ([`ARCH-18`](../architecture/definition.md#the-file)) |
| `open` | From the definition approved on the pull request until the merge |
| `merged` | On the base: a person read `verify`'s findings in the pull request and merged it |
| `dropped` | Dropped before its definition was approved: its branch deleted, so it leaves nothing behind |
| `retired` | Dropped after its definition was approved, through another change that names it |

The track is computed from the scope, and a person can force `full`. What it is, from a business change to a correction, is its [kind](../architecture/development.md#kinds). One change has **one issue** in
the tracker; its tasks are a checklist in it ([`ARCH-15`](../architecture/tracker.md)). Its history is
git: the branch's commits and the pull request ([`DEC-49`](../../decisions/DEC-49-lean-records.md)).
