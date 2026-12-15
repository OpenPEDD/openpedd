---
title: "DEC-55 · A change may chain on another; a PR lands by a merge commit; every commit title has a type; the base is protected by the classic rules"
description: Chained PRs retargeted when the branch below is deleted; merge commits only; commitlint's types plus spec, checked by pedd; classic branch protection with no linear history, printed by pedd init
owner: Kevin
version: "1.1"
updated: "2026-12-09"
---

# DEC-55 · A change may chain on another; a PR lands by a merge commit; every commit title has a type; the base is protected by the classic rules

**Closes:** `Q-29`, `Q-30`, `Q-31`, `Q-32` · **Date:** 2026-12-08 · **Superseded in part by:** [`DEC-56`](DEC-56-urgent-fix-and-rulesets.md): a public repository protects its base with a ruleset

The way a change used git was written for one change at a time. In practice changes were chained
(CHG-058 on CHG-057), which the branch check refuses; PRs landed by merge commits, written nowhere;
commit titles other than a task's took any shape; and nothing said what protects the base.

| Decided | Why |
|---|---|
| **A change may chain on another whose PR is open**: its branch is cut from that change's branch, its PR targets it and names the chain and the order to merge. When the change below merges, its branch is deleted and GitHub retargets the PR to the base ([`ARCH-06`](../foundations/architecture/branches.md#a-chained-change)) | Work that depends on an unmerged change does not wait. GitHub's native stacks need a linear history, which a merge commit does not give ([`MKT-39`](../foundations/market/branching-and-merging.md)) |
| **A PR lands by a merge commit**, the only method the repo allows ([`ARCH-06`](../foundations/architecture/branches.md#merging-into-the-base)) | Each task stays one commit with its ID, its **Spec** section and the hash its checklist names. A squash folds the tasks, gathers every co-author ([`DEC-32`](DEC-32-one-pr-per-stage.md)) and makes the chained PRs above conflict; a rebase changes the hashes the checklist names |
| **Every commit title has a type**: `<type>(<module or area>): <what changed>`, with commitlint's conventional types plus `spec`; a request's first commit is `CHG-nnn · request: <slug>`. `pedd check` checks it on the PR ([`ARCH-06`](../foundations/architecture/branches.md#commit-titles)) | One shape reads in `git log` and feeds release tools; GitHub holds a message pattern only on Enterprise |
| **The base is protected by the classic branch rules**: a PR to merge, the `pedd` check required, one approval on GitHub dismissed on each push while `/approve` is not counted (none for a team of one), no force push or deletion, head branches deleted on merge, no linear history. `pedd init` prints the commands and runs none ([`ARCH-06`](../foundations/architecture/branches.md#protecting-the-base)) | Rulesets need a public repo on the Free plan. Deleting the head branch is what retargets a chain; linear history would forbid the merge commit. Printing follows `Q-24`'s proposal: what touches the remote is reviewed first |

Built in `@openpedd/cli` 0.21.0: `pedd branch change --on`, the branch check accepting a chain, the
`commits` check of `pedd check`, and `pedd init` printing the protection.
