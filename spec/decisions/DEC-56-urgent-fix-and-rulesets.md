---
title: "DEC-56 · An urgent fix opens its two PRs before it merges; a public repository protects its base with rulesets"
description: Both PRs of an urgent fix are open before the merge into production, and a branch deleted at that merge is pushed again and its PR reopened; rulesets where the repository is public or the plan allows them, the classic rules otherwise
owner: Kevin
version: "1.0"
updated: "2026-12-09"
---

# DEC-56 · An urgent fix opens its two PRs before it merges; a public repository protects its base with rulesets

**Closes:** `Q-33`, `Q-34` · **Supersedes:** part of [`DEC-55`](DEC-55-chains-merges-commits-base.md): the base is protected by rulesets where they are available · **Date:** 2026-12-09

| Decided | Why |
|---|---|
| **An urgent fix opens both of its PRs before the merge into production**: `fix/{slug}` into production, and into the base. If GitHub deleted the branch at the first merge, it is pushed again from the local copy and the PR into the base is reopened ([`ARCH-08`](../foundations/architecture/release.md#when-production-breaks)) | Head branches are deleted on merge ([`DEC-55`](DEC-55-chains-merges-commits-base.md)), and GitHub's docs do not say whether it keeps a branch that is the head of another open PR; they say only that it retargets the PRs whose base it deletes ([`MKT-39`](../foundations/market/branching-and-merging.md)). Restoring works either way and needs no new command. A new branch cut from production would be a new change: `pedd branch` numbers it, and the branch check refuses a branch holding two |
| **A repository that is public, or whose plan allows rulesets, protects its base with a ruleset**; the classic branch rules otherwise. `pedd init` prints both, the ruleset first, and runs neither ([`ARCH-06`](../foundations/architecture/branches.md#protecting-the-base)) | Rulesets stack, readers can see them, and they require the merge method themselves. On the Free plan they work only on public repositories. `pedd init` does not read the repository's visibility: the person who runs the commands knows it |
