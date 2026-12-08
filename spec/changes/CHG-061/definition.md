---
title: "CHG-061 · Branching cleanup: definition"
description: The request — the spec says one branch, one issue and one PR per change everywhere, the urgent fix is a fix, and what is still open about chaining, merging, commits and the base is asked
owner: Kevin
version: "0.1"
updated: "2026-12-08"
status: draft
---

# CHG-061 · Branching cleanup

**Scope:** how a change uses git and the tracker: its branch, its PR, its issue, its commits, the
urgent fix. **Track:** `chore`: it aligns what was left behind by `DEC-48`, and asks what is not decided.

## What was asked

Ignacio, 2026-12-08: to see whether the branching method (features, fixes, commits, PRs, gates) is
already defined or has to be discussed; then, to fix what contradicts it and open what is not decided.

## Items

| Item | State | Client's words |
|---|---|---|
| One PR per stage is superseded by one PR per change ([`DEC-32`](../../decisions/DEC-32-one-pr-per-stage.md), [`DEC-48`](../../decisions/DEC-48-lean-cycle.md)) | done | "hay algo contemplado?" |
| The urgent fix is the `fix` track with `--urgent`, on a `fix/` branch, merged back into the base by its own PR ([`ARCH-08`](../../foundations/architecture/release.md#when-production-breaks)) | done | "features, fixes y demás" |
| One issue per change: its tasks, its stages' notes and its definition of done in it, moved by the PR's events ([`ARCH-15`](../../foundations/architecture/tracker.md#the-issue)); the stages, skills and judge that wrote to a sub-issue or an implementation branch now write to the change's issue and branch | done | "branching, prs" |
| How branching, merging, commit messages and protecting the base are done elsewhere, surveyed ([`MKT-39`](../../foundations/market/branching-and-merging.md)) | done | "hay que discutirlo?" |
| Whether a change may be chained on another (`Q-29`) | open | — |
| How the PR merges into the base (`Q-30`) | open | — |
| The title of a commit that is not a task (`Q-31`) | open | "tema de commits" |
| Which rules protect the base (`Q-32`) | open | "gates" |

## Summary

A change has one branch, one issue and one PR. Its tasks are commits on the branch and a checklist in
the issue; the PR moves the issue. An urgent fix is cut from production, merges there, and merges back
into the base at once. Chaining, the merge method, commit titles and the base's protection are open
questions, each with a proposal.
