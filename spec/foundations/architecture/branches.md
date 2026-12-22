---
title: Branches and tasks
description: ARCH-06 · The one branch and one pull request of each change, chained or not, its tasks as commits, how it merges, commit titles, the base's protection, and its issue in the tracker
owner: Kevin
version: "1.20"
updated: "2026-12-22"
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
| **Chained change branch**: `feat/exports` | The branch of a change whose PR is open ([below](#a-chained-change)) | The same as a change branch | The branch below, through its PR, retargeted to the base when that one merges | As a change branch |
| **Release branch**, optional: `release/january` | The base | What goes out next, and only its fixes ([`ARCH-08`](release.md#a-release)) | Production and the base, by two PRs | When a person confirms it |
| **Edit branch**: `edit/DEV-nnn-1` | The change branch of an `agreed` request | One edit to its definition ([`ARCH-21`](requests.md#edit-branch)) | The change branch, through its own PR | When the builder merges it |

**A branch a tool names**: `dependabot/…` enters as a `chore` into the base; `claude/…` is renamed to a change
branch, with `git branch -m`, before its PR ([`DEC-63`](../../decisions/DEC-63-technical-defaults.md)).

The prefix of the change branch follows the track: `feat/` for `full`, `fix/`, `chore/`. A `chore` that only
orders the code may be named `refactor/` by hand ([`DEC-70`](../../decisions/DEC-70-scripts-in-typescript.md)). A
`fix --urgent` is cut from production and merges there and back into the base ([`ARCH-08`](release.md)).

## The pull request [#the-pull-request-to-the-base]

1. **`specify` opens it as a draft** with the definition, from the repo's PR template, which already has the `Spec` section and the `Chain:` line, left out when it targets the base. Its `Spec` section lists every edit to `spec/`, each with its reason ([`RULE-10`](../rules/cycle.md#rule-10)).
2. **A person approves the definition on the PR** before `build` starts.
3. `design`, `build` and `verify` push to the same branch. An edit any of them makes to the spec is added to the `Spec` section; an edit the section does not list fails the check.
4. Before `verify`, **the PR's target is fetched by name and merged into the change branch**: the base, or the branch below for a chained change ([below](#a-chained-change)). Conflicts are solved there, never on the target. The pipeline runs again on the result.
5. `verify` leaves its findings as a comment on the PR and marks it ready. **A person reads them, tries the change on its preview, and merges, or sends it back.**

## Merging into the base [#merging-into-the-base]

**A PR lands by a merge commit**, the only method the repo allows ([`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)). Each task stays one
commit on the base, with its ID, its **Spec** section and the hash its checklist names
([`ARCH-15`](tracker.md#the-tasks)). The head branch is deleted on merge.

## A chained change [#a-chained-change]

**A change may start on another whose PR is open**, when it needs what that one adds:
`pedd branch change <slug> --on <change>` cuts it from that change's branch, and its PR targets it.
The PR names the chain and the order to merge (`Chain: CHG-057 → CHG-058`; `Merge after CHG-057`).
When the change below merges, its branch is deleted and GitHub retargets the PR to the base; its base is
then merged in, as for any change. It merges only after the one below.

From the base to production is a promotion, through the project's environments ([`ARCH-08`](release.md#the-promotion)).

## The tasks are commits [#the-tasks-are-commits]

**Each task is one commit on the change branch**: the task's ID first in the title
(`feat(automations): 1.1 triggers`), its **Spec** section in the body, the local gates green before it
([`ARCH-11`](pipeline.md#nothing-left-unrecorded)), pushed at once, and ticked in the checklist with the
commit ([`ARCH-15`](tracker.md#the-tasks)). The review and `verify`'s fixes are commits too.

## Commit titles [#commit-titles]

**Every commit title has a type**: `<type>(<module or area>): <what changed, as a sentence>`. The types
are commitlint's conventional ones (`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`,
`revert`, `style`, `test`) plus `spec`, for an edit to the spec alone. A task's title also carries its ID
first (`feat(automations): 1.1 triggers`), and a request's first commit is `DEV-nnn · request: <slug>`.
The IDs a commit touches close the title in parentheses. Merge commits keep git's own title. `pedd check`
warns on each title of the PR without one ([`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md)):
a new practice enters as recommended, and fails only from a later minor version
([baseline](../../modules/workspace/baseline.md#the-version)).

**Tasks in parallel**, which never touch the same files ([`ARCH-04`](agents.md#how-agents-work)), each
work on a short branch, `feat/automations--1.2`, that never opens a PR. Done, the session **merges it
locally** into the change branch, solves any conflict, and pushes; a refused push is fetched and
merged again.

## A request [#a-request]

**A client's request has no branch until it is taken** ([`DEC-77`](../../decisions/DEC-77-requests-apart.md)). Then each development it brings gets
its own, cut from the base, holding only its definition. How it is numbered, edited, renamed at approval and dropped is
[`ARCH-21`](requests.md).

## Creating a branch [#creating-a-branch]

**Where a branch is cut from is never chosen by an agent.** One command creates every work branch,
and CI refuses one cut from anywhere else.

| Piece | Does |
|---|---|
| **`pedd branch <issue>`**, also as `/branch` | Reads the tracker and the change: a change or a request is cut from the base, numbered as [`ARCH-21`](requests.md#numbering) says; an edit branch from its change branch. A change branch that exists is returned as it is. It names it by `branches` in `workspace.yaml`, pushes it, and prints it |
| **The branch check** in the CI action ([`ARCH-13`](review.md#the-judges-in-ci)) | Fails a PR whose target or merge-base does not match the table [above](#the-branch), a chained one included, and prints the `pedd branch` command that fixes it. A [promotion](release.md#the-promotion) passes. **A change branch with no `changes/<DEV>/` of its own warns**: nobody can tell where it comes from ([`DEC-67`](../../decisions/DEC-67-glossary-rules-branch-checks.md)) |
| **A permission rule** installed by `pedd install` | Denies agents `git checkout -b`, `git switch -c` and `git branch <name>` for work branches; they run `pedd branch` ([`ARCH-12`](running.md#keeping-the-context-small)). A task's short branch is cut by `pedd` |

The check is what guarantees it; the command and the rule keep it from going red.

## Protecting the base [#protecting-the-base]

The base is protected by a GitHub **ruleset** where the repository is public or its plan allows them,
and by the **classic branch rules** otherwise; rulesets need a public repo on the Free plan
([`DEC-55`](../../decisions/DEC-55-chains-merges-commits-base.md), [`DEC-56`](../../decisions/DEC-56-urgent-fix-and-rulesets.md), [`MKT-39`](../market/branching-and-merging.md)).
Both hold the same rules. `pedd init` prints both, the ruleset first, and runs neither
([`DEC-63`](../../decisions/DEC-63-technical-defaults.md)).

| Rule | Why |
|---|---|
| A PR to merge; no push straight to the base | Everything on the base went through the cycle |
| The `pedd` check required | A red stays out by the rule, not by a person ([`ARCH-13`](review.md#the-judges-in-ci)) |
| One approval on GitHub, dismissed on each push, while the pipeline does not count `/approve` yet ([`FR-WSP-16`](../../modules/workspace/team.md#next)); none when the team is one person | What was approved is the commit that was read. Until `/approve` is counted, the branch rule decides who approves; GitHub never lets a person approve their own PR |
| No force push and no deletion | The base's history is what the task checklists name |
| Merge commits only, no linear history | [Above](#merging-into-the-base) |
| Head branches deleted on merge | It is what retargets a chained PR to the base |

## The tracker

The change is one issue; its tasks are a checklist in it ([`ARCH-15`](tracker.md)). The PR names the
issue with a non-closing word.

## Configuration

```yaml
# workspace.yaml
branches:
  base: dev                    # where finished changes land
  change: "{prefix}/{slug}"    # feat/, fix/ or chore/, by track, or refactor/; its tasks are commits
  edit: "edit/{change}-{n}"    # one per edit to an agreed request
```

## Rules

| Rule | Why |
|---|---|
| Nothing reaches the base before a person merges after `verify` | The base is always something a person accepted |
| **One branch and one PR per change**; a task is a commit titled with its ID | A PR is a review; a task is not one ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)) |
| The PR's target is merged into the change branch before `verify` | Conflicts are found on the branch that caused them |
| A chained change merges only after the one below | Its PR holds the commits of the one below until then |
| A PR lands by a merge commit; every commit title has a type | The tasks stay commits on the base, and `git log` reads one way |
| Every task commit and the PR carry their **Spec** section | It is how a person sees each edit to the spec, and the history is git ([`DEC-49`](../../decisions/DEC-49-lean-records.md)) |
