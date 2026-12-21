---
title: Release
description: ARCH-08 · Environments, the preview a PR is tried on, the difference between deploying and launching, and what happens when production breaks or a feature retires
owner: Kevin
version: "1.7"
updated: "2026-12-21"
---

# ARCH-08 · Release

**Deploying is not launching** ([`DEC-15`](../../decisions/DEC-15-launch.md)). Deploying puts code in
an environment. Launching is the moment customers get the feature, and only then is it announced.

## Environments

A configurable list, in order, in `workspace.yaml`. One is marked `public`.

```yaml
environments:
  - { name: staging, branch: release }          # optional
  - { name: production, branch: main, public: true }
```

A project with no staging goes from the base straight to `main`.

### The promotion [#the-promotion]

**A promotion is a pull request from one environment's branch into the next one's**, the base first:
`dev → release → main`. It carries every change finished since the last one, so no work branch is cut for it.

| Rule | Why |
|---|---|
| One step at a time: the base never skips an environment | What reaches production was in staging first |
| The branch check passes it only with commits already on that branch of this repository ([`ARCH-06`](branches.md#creating-a-branch)) | A fork can name any branch `dev` |
| Nothing is promoted from the last environment; an urgent fix returns to the base by its own PR ([below](#when-production-breaks)) | Work goes one way |
| An environment's branch is protected from deletion, as [the base](branches.md#protecting-the-base) is | Head branches are deleted on merge, and here the head is `dev` |

### A release, optional [#a-release]

When trying the base holds up those who go on working, what goes out is prepared apart, on its own branch and environment.
Otherwise the base goes straight on.

| # | Step |
|---|---|
| 1 | `release/<name>` is cut from the base and deployed on its own, with its own data. One open at a time |
| 2 | It is tried. Its fixes are made there, each by its `fix/` PR; nothing new enters, and what reaches the base meanwhile waits for the next |
| 3 | A person confirms it |
| 4 | It merges into production **and into the base at the same moment**, by two PRs opened before any merge, so the base receives the fixes |
| 5 | The branch is deleted |

An urgent fix while one is open goes into it too, or the release would undo it. A project uses this or a fixed `release` branch as an
environment, never both: git does not allow the two names ([`DEC-68`](../../decisions/DEC-68-domain-and-architecture-items.md)).

## The preview [#the-preview]

Each PR has a **preview**: its last commit deployed on its own, where the person tries the feature
before merging ([the walkthrough](walkthroughs.md)). It is not in the list above: it is born and dies
with its PR ([`MKT-40`](../market/preview-environments.md)).

| Rule | Why |
|---|---|
| Deployed on each push to the PR, its link posted on the PR | The person tries what will merge, not what was there before |
| Access only for the team | Several hosts make a preview public by default |
| Its own secrets, scoped to previews; a PR from a fork gets none until an approver comments `/pedd recheck` ([`ARCH-13`](review.md#the-judges-in-ci)) | A fork could read them |
| Its own datastore, built from the migrations and filled by a seed with made-up data; never production's database, never a copy of its data | A preview on production's data writes to it; a copy carries real personal data |
| Destroyed when the PR merges or closes, at the smallest size the host offers | What is left behind keeps billing |

A product with nothing deployed yet tries the PR on the branch, run locally, with the same seed.

## The two moments of `publish`

| Moment | When | What |
|---|---|---|
| **Prepare** | At the merge to the base, after `verify` ([`ARCH-06`](branches.md#the-pull-request-to-the-base)) | Applies the deltas to the spec; writes help, Walkthrough and Release Note with `status: prepared`, unlisted. Requirements move to `accepted` |
| **Launch** | On the `public` environment, with a successful deploy and, if there is a flag, the flag on for everyone | Publishes what was prepared; requirements move to `live`; the change is archived |

A launch is run by a person: `pedd launch` by hand, or the Cloud's Launch section. Launching several
changes separately needs a flag on each ([`ARCH-09`](flags.md)); without flags, what is on the base
launches together.

## A package [#a-package]

A package others install (a CLI, a library) is released by the pipeline, never from a person's machine
([`DEC-63`](../../decisions/DEC-63-technical-defaults.md)). On each merge that changes its version:

| Step | Leaves |
|---|---|
| 1. A tag, `<package>@<version>`, on the merge commit | The exact code of that version |
| 2. A release with the lines of `CHANGELOG.md` that name that version | What changed, for whoever updates |
| 3. Its publication to npm **with provenance** | Anyone can check which commit and which run it came from |

A version already tagged is left alone, so a run can be repeated. In this repo it is
`.github/workflows/release.yml`; step 3 waits for the MVP (`Q-14`), behind the repository variable `NPM_PUBLISH`.

## The Release Note

| Links | To |
|---|---|
| Public | The article (*how it is used*), the Walkthrough, the requests it solves |
| Internal | The change, its PRs, its deploy |

## After launching

With the `observability` capability, each error event carries the flags evaluated, so an error can
be tied to a feature. During a **watch window** set in the `Delivery Pipeline`, a regression alerts
the person and proposes turning the flag off. It turns off on its own only if the project configured
it. A partial rollout stops growing.

## When production breaks

In this order, because each step costs more than the one before:

| # | Action | When |
|---|---|---|
| 1 | **Turn the flag off** | The feature has one: no deploy, seconds |
| 2 | **Roll back the deploy** | A known good deploy exists and no migration ran since |
| 3 | **Roll forward with an urgent fix** | Anything else, and always after a migration |

The urgent fix is the `fix` track run with `--urgent`: it deploys first and verifies after
([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)).

1. `pedd branch` cuts it from the `public` environment's branch: `fix/{slug}` ([`ARCH-06`](branches.md#the-branch)).
2. `build` writes the test that reproduces it, red, then fixes it.
3. **Both PRs are opened before any merge**: `fix/{slug}` into production, and into the base ([`DEC-56`](../../decisions/DEC-56-urgent-fix-and-rulesets.md)).
4. One person approves, and it merges into production and deploys.
5. **The PR into the base merges at once.** If GitHub deleted the branch at the first merge, it is pushed again from the local copy and that PR is reopened. Its issue closes only when both PRs merged.
6. `verify` runs on the bug's area, on the base.
7. If the spec did not cover it, a `full` change follows.
8. **A short note in its issue** before it closes: what happened, why no check caught it, and the check, test or rule it adds. It speaks of the system, never of a person ([`DEC-65`](../../decisions/DEC-65-public-repo-and-code-checks.md)).

## Migrations

A migration cannot hide behind a flag. Each one **works with the previous version of the code and
the next** (expand, migrate, contract): adding comes first, removing ships in a later change.

**Production's database is copied right before each migration runs**, and the copy is kept until the
next one. Its restore is rehearsed on a copy once a quarter. Point-in-time recovery is for a product that
cannot lose an hour, and its `General Requirements` say so ([`DEC-65`](../../decisions/DEC-65-public-repo-and-code-checks.md)).

## Retiring a feature

A retirement is a change with `REMOVED` deltas and a `DEC`; its requirements end `deprecated`.

| Goes | How |
|---|---|
| The announcement | A Release Note of type *removed*, with its date, before the flag goes off |
| The flag | Off on that date, then removed with the code, as a `chore` |
| The help | The article redirects to what replaces it |
| The Walkthrough | Deleted |
| The API | Marked deprecated first, removed in a breaking version |
| The data | Kept or deleted as the `Privacy` foundation says |
| The tests | Removed; their lines leave `tests.lock` by decision in `verify` |
