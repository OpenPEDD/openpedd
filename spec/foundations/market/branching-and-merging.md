---
title: Branching, merging and commit messages
description: MKT-39 · How GitHub, Graphite, ghstack, Git Town, Sapling, spr, GitLab, Conventional Commits, Angular, commitlint, release-please, semantic-release, Changesets, git and trunk-based development handle stacked pull requests, the merge method, commit messages and protecting the base. Surveyed 2026-12-08
owner: Kevin
version: "1.0"
updated: "2026-12-08"
---

# MKT-39 · Branching, merging and commit messages

Surveyed on 2026-12-08, from the pages each row names, read that day: official docs, the tools' own repos,
and the source of GitHub's docs (`github/docs`) where the rendered page was unclear. Marked *unverified*:
seen only in search results. How merge queues land parallel PRs is in [`MKT-07`](asking-and-landing.md).

## Stacked pull requests

PR B targets PR A's branch; only the bottom PR targets the base.

| Source | What it does | Where it breaks | Page |
|---|---|---|---|
| **GitHub, native stacks** | GA on all github.com plans since 2026-10-06. Every PR is evaluated against the rules of the **stack base**: reviews, required checks, CODEOWNERS, deployments; Actions run as if each PR targets the base. Merging a PR merges everything below it; the PRs above retarget and are rebased automatically. All three merge methods; squash gives one commit per PR. In the merge queue a stack is one merge group; an ejected PR takes those above it out. **Rebase stack** keeps approvals when the diff is unchanged, even with dismiss-stale on | Same repository only; not in GitHub Desktop or Enterprise Server yet. Bottom-up only. A "fully linear history between every branch" is required to merge, so a moved trunk needs a cascading rebase. Auto-merge still rolling out at GA | *About stacked PRs*; *Stacked pull requests* (reference); changelog, 2026-10-06 |
| **GitHub, plain chained PRs** | Deleting a merged head branch retargets the PRs based on it to the merged PR's base | A manual base change can drop commits from the timeline and outdate comments. `on.pull_request.branches` matches the **target**, so a workflow limited to `main` skips upper PRs | *Merging a pull request*; *Changing the base branch*; *Workflow syntax* |
| **Graphite** | From the top of the stack, merges it all, one PR at a time, waiting for checks at each step. Rebases lazily, only on conflict, retargeting through temporary `graphite-base/*` branches | Only from the Graphite app. With "dismiss stale approvals" on, a stack cannot merge. Admin bypass fails with rulesets. Squash and rebase cause false conflicts upstack. About one minute per PR | graphite.com/docs/merge-pull-requests |
| **ghstack** | One PR per commit, on `gh/<user>/<N>/base`, `head` and `orig` branches | "You will NOT be able to merge these commits using the normal GitHub UI": `ghstack land` instead. Needs write access upstream | github.com/ezyang/ghstack |
| **Git Town** | Each PR targets its parent; `git town sync` updates the stack in order; ships with fast-forward | Oldest-first only. Squash-merging the oldest branch causes "phantom conflicts" | git-town.com/stacked-changes |
| **Sapling** · **spr** | One PR per commit. spr merges by folding the stack into one PR and closing the rest, to save CI | Sapling's PRs "may be confusing to reviewers using the GitHub pull request UI"; it points to ReviewStack. spr merges from its CLI | sapling-scm.com/docs/git/github; github.com/ejoffe/spr |

## Merge method into the base

| Source | What it does | Where it breaks | Page |
|---|---|---|---|
| **GitHub, merge commit** | Branch commits plus a merge commit (`--no-ff`). Default message: `Merge pull request #123 from …`, or the PR title, or title and description | Not linear | *About merge methods on GitHub*; *Configuring commit merging* |
| **GitHub, squash** | One commit. Default message: the single commit, or PR title plus commit list; or title only, title and commit details, title and description. Every commit author becomes a co-author (changelog 2019-12-19; current docs silent) | "You lose information about when specific changes were originally made and who authored the squashed commits." Reusing the head branch re-lists squashed commits; "works best for short-lived branches" | *About pull request merges*; *Configuring commit squashing*; changelog *Improved attribution when squashing commits* |
| **GitHub, rebase** | Each commit replayed onto the base; linear | New SHAs and committer; empty commits dropped; lands "without commit signature verification" | *About merge methods on GitHub* |
| GitHub settings | Each method allowed per repo; with several, the merger chooses. A ruleset can require one; in a merge queue, the queue's method rules | A ruleset method the repo disables blocks the merge | Same; *Available rules for rulesets* |
| **GitLab** | Merge commit (default), semi-linear, fast-forward; squash: do not allow, allow, encourage, require | Auto-rebase drops GPG signatures and skips the pipeline. No method recommended | docs.gitlab.com, *Merge methods* |
| **git** | `bisect --first-parent` treats a merge as one step; `revert -m` reverts a merge | Reverting a merge "declares that you will never want the tree changes brought in by the merge" | git-scm.com, *git-bisect*, *git-revert* |
| **Linux** | "Separate each logical change into a separate patch"; each must build, for bisect | Patches by mail, not PRs | kernel.org, *Submitting patches* |
| **Kubernetes** | Tide merges after `/lgtm` and `/approve`; label `tide/merge-method-squash` squashes. Fixups as new commits during review, cleaned up at the end | No default method stated | kubernetes.dev, *Pull requests* |
| **Rust** | "No merge-commit policy" in PRs; rebase; `@bors squash`; bors tests in its queue; `rollup` PRs merge together; "never merged by hand" | Merge commits get `has-merge-commits` | rustc-dev-guide, *Using Git*, *PR lifecycle* |

React's choice was not found in its docs.

## Commit message format

| Source | What it does | Where it breaks | Page |
|---|---|---|---|
| **Conventional Commits 1.0.0** | `<type>[optional scope]: <description>`, body, footers. `fix` PATCH, `feat` MINOR, breaking MAJOR, marked by `!` before the colon or a `BREAKING CHANGE:` footer (uppercase; `BREAKING-CHANGE` too). Footers follow git trailers: `Reviewed-by: Z`, `Refs: #123`. Other types allowed, no SemVer effect | Reverts left to tools (suggests `revert:` plus `Refs: <SHAs>`). FAQ: with squash, maintainers rewrite the message at merge; a wrong type is just skipped | conventionalcommits.org/en/v1.0.0 |
| **Angular** | `<type>(<scope>): <short summary>`. Types `build`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `test`. Imperative, lowercase, no period. Body required except `docs`, 20+ characters, says why. Footers `BREAKING CHANGE:`, `DEPRECATED:`, `Fixes #n` | Scopes are Angular's packages | angular/angular, *commit-message-guidelines.md* |
| **commitlint config-conventional** | `type-enum`: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`. Header, body and footer lines up to 100 characters | Adds `chore`, `revert`, `style` to Angular | *@commitlint/config-conventional/src/index.ts* |
| **release-please** | "Assumes you are using Conventional Commit messages"; releases from `feat`, `fix`, `deps`; `!` major; `Release-As:` footer. "We highly recommend that you use squash-merges" | `chore`, `build` release nothing. `BEGIN_COMMIT_OVERRIDE` "will not work with plain merges" | github.com/googleapis/release-please |
| **semantic-release** | Angular convention by default: `fix` patch, `feat` minor, `BREAKING CHANGE:` footer major; preset configurable | Squash not addressed | github.com/semantic-release/semantic-release |
| **Changesets** | Reads no commits: a Markdown file per change names packages, `major`/`minor`/`patch`, and a changelog summary. "Squashing and modifying commits being completely safe" | One more file per change | changesets/changesets, *docs/guide/why.md*, *technical-decisions.md* |
| **git trailers** | `key: value` block at the end, after a blank line; keys alphanumerics and `-`; `interpret-trailers --trailer` adds them | No `Co-authored-by` in git's own page | git-scm.com, *git-interpret-trailers* |
| **GitHub** · **Linux** | `Co-authored-by: name <email>`, the account's email. Linux: `Signed-off-by`, `Co-developed-by`, `Reviewed-by`, `Fixes: <SHA> ("subject")`, `Link:`; imperative summary, 70–75 characters | Kubernetes: subject 50, max 72; closing keywords get `do-not-merge/invalid-commit-message` | *Creating a commit with multiple authors*; *Submitting patches*; kubernetes.dev |

## Protecting the base branch

| Source | What it does | Where it breaks | Page |
|---|---|---|---|
| **GitHub, classic protection** | Required approvals; dismiss stale approvals on a diff-changing push; code owners; approval by someone other than the last pusher; status checks **strict** ("up to date") or loose; conversation resolution; signed commits; linear history; merge queue; deployments; lock; "Do not allow bypassing". Force push and deletion blocked by default | One rule per branch; admins exempt unless set. Loose checks: fewer rebuilds, more risk | *About protected branches* |
| **GitHub, rulesets** | Same rules; several stack, the most restrictive wins; bypass list by role, team or app; Active, Disabled, and Evaluate on Enterprise; branches and tags by `fnmatch`; visible to readers; required merge method; required merge queue with method, concurrency, group size, timeout | Free: public repos only. Merge queue rule not at org level. Commit message patterns Enterprise only; on squash, every branch commit must match | *About rulesets*; *Available rules for rulesets* |
| GitHub, linear history · merge queue | Linear: squash or rebase only. Queue: "up to date" without authors updating | Repo must allow squash or rebase. Checks must also run on `merge_group` ([`MKT-07`](asking-and-landing.md)) | *About protected branches*; *Managing a merge queue* |
| GitHub, auto-delete head branches | Admin setting; for forks, the fork's setting | Protection or rulesets can block it | *Managing the automatic deletion of branches* |
| **trunkbaseddevelopment.com** | Branches "should only last a couple of days", review wait included; one developer (two pairing; with agents, one and their agents). Merge only to close, then delete; after "a prioritized code review" | Over two days risks a long-lived branch. No merge style prescribed | *Short-lived feature branches* |

## Across the sources

| Finding | Source |
|---|---|
| GitHub stacks natively: each PR in a stack meets the stack base's rules and runs its workflows as if aimed at the base | GitHub stacked PRs reference |
| Plain chained PRs retarget only when the lower branch is deleted; workflows filtered on `main` skip them | GitHub *Merging a pull request*; *Workflow syntax* |
| Squash-merging the lower PR is the main source of conflicts upstack: same change, new hash | Git Town; Graphite; GitHub *About pull request merges* |
| Every third-party stack tool lands outside GitHub's merge button | ghstack; Graphite; spr |
| Squash loses per-commit authorship in history; GitHub adds co-author trailers | GitHub merge methods; changelog 2019-12-19 |
| release-please and semantic-release read commit messages; Changesets reads files and ignores history | release-please; semantic-release; Changesets |
| release-please recommends squash; Rust bans merge commits in PRs; GitHub and GitLab recommend no method | release-please; rustc-dev-guide; GitHub; GitLab |
| Conventional Commits fixes only `feat` and `fix`; the rest come from Angular via commitlint, which adds three | Conventional Commits; Angular; commitlint |
| Enforcing a message format on GitHub's server is Enterprise only | *Available rules for rulesets* |
| Rulesets layer and are visible; classic protection is one rule per branch | *About rulesets*; *About protected branches* |
| Short-lived means days, review time included | trunkbaseddevelopment.com |
