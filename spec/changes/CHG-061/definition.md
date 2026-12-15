---
title: "CHG-061 · Branching cleanup: definition"
description: The request — the spec says one branch, one issue and one PR per change everywhere, the urgent fix is a fix, and how a change chains, merges, titles its commits and protects the base is decided
owner: Kevin
version: "0.6"
updated: "2026-12-09"
status: draft
---

# CHG-061 · Branching cleanup

**Scope:** how a change uses git and the tracker: its branch, its PR, its issue, its commits, the
urgent fix. **Track:** `chore`: it aligns what was left behind by `DEC-48`, and decides what was not ([`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)).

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
| Whether a change may be chained on another (`Q-29`, closed by [`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)) | done | "acepto las 4" |
| How the PR merges into the base (`Q-30`, closed by [`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)) | done | "acepto las 4" |
| The title of a commit that is not a task (`Q-31`, closed by [`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)) | done | "tema de commits" |
| Which rules protect the base (`Q-32`, closed by [`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)) | done | "gates" |
| How an urgent fix gets back to the base when its branch is deleted at the merge (`Q-33`, closed by [`DEC-56`](../../decisions/DEC-56-urgent-fix-and-rulesets.md)) | done | "las propuestas están bien" |
| Whether a public repository protects its base with rulesets (`Q-34`, closed by [`DEC-56`](../../decisions/DEC-56-urgent-fix-and-rulesets.md)) | done | "las propuestas están bien" |
| This repo's spec check job is named `Spec checks`, as the template's, so `pedd init`'s protection applies to it | done | "dale." |
| Protect this repo's `main`: the ruleset and the merge settings `pedd init` prints ([`DEC-56`](../../decisions/DEC-56-urgent-fix-and-rulesets.md)). Needs an admin of the repository | open | "dale, aplicá la protección" |
| Turn on secret scanning, push protection and Dependabot alerts on this repo; delete the 46 remote branches already merged into `main`; write `SECURITY.md`. The first needs an admin | open | "dale." |
| Run the checks on the base, pin the actions and Dependabot, releases, a PR template (`Q-35` to `Q-38`) | open | "dale." |

## Summary

A change has one branch, one issue and one PR. Its tasks are commits on the branch and a checklist in
the issue; the PR moves the issue. An urgent fix is cut from production, merges there, and merges back
into the base at once. Chaining, the merge method, commit titles and the base's protection are
decided: a change may chain on another, a PR lands by a merge commit, every commit title has a type,
and the base is protected by a ruleset where the repository is public, the classic rules otherwise
([`DEC-56`](../../decisions/DEC-56-urgent-fix-and-rulesets.md)). An urgent fix opens both of its PRs before it merges.
