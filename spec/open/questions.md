---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Kevin
version: "1.11"
updated: "2026-12-08"
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](../foundations/rules/writing.md#rule-08)).
Closed so far: `Q-01` to `Q-06`, `Q-10`, `Q-11` and `Q-20` (`DEC-01` to `DEC-06`, `DEC-10`, `DEC-40`, `DEC-11`); `Q-12`, `Q-13` and `Q-23` (the ID hash, anchors and the weight table's cells) went with what they asked about ([`DEC-49`](../decisions/DEC-49-lean-records.md)).

| # | Question | Proposal | Blocks |
|---|---|---|---|
| Q-14 | The scope of the MVP: which stages and adapters ship first | `workspace`, `specify`, `pedd check` with criteria and their tests, `pedd status`, MCP and reader | The roadmap |
| Q-15 | OpenPEDD Cloud pricing and plans | Lives in `openpedd-cloud` | — |
| Q-16 | The visual identity | Distinct from OpenSpec and OpenSDD (`DEC-01`) | The public launch |
| Q-17 | CLI telemetry: none, opt-in or opt-out | — | The first release |
| Q-18 | Project governance: CLA, `CONTRIBUTING`, code of conduct, who merges | — | Going public |
| Q-19 | Trackers besides Linear (Jira, GitHub Issues), and when | — | — |
| Q-21 | OpenPEDD's north-star metric | Products whose spec stays `fresh` week over week, or bugs found at acceptance that the spec already covered | `BIZ-05` |
| Q-22 | How `pedd init` detects the stack: Specfy's Stack Analyser or its own rules | Stack Analyser, tried on Reclee first (`MKT-02`) | `pedd init` |
| Q-24 | Whether `pedd init` commits what it writes and creates the base branch (`branches.base`) on the remote, or leaves both to the person | Leave both: print the commands, so what it wrote is reviewed first ([Writing safely](../modules/workspace/prd.md#writing-safely)) | The Cloud reading the spec of a project started with `init` |
| Q-25 | Whether a change with screens also needs the approval of the `accessibility-specialist` or the `content-designer`, and the branding change that of the `brand-designer`, when the team has one, besides the merge | No: their findings reach the merge through the judges and `verify`'s comment ([`DEC-44`](../decisions/DEC-44-team-roles.md)) | Counting `/approve` per role (`FR-WSP-16`) |
| Q-26 | Whether a write made offline is queued on the device and sent when the signal returns, or fails and is retried by hand ([`RULE-47`](../foundations/rules/mobile.md#rule-47)) | Retried by hand until a product needs offline work; a queue needs conflict handling ([`RULE-41`](../foundations/rules/interaction.md#rule-41)) | Offline writes |
| Q-27 | Whether a product is an installable app by default: a manifest and a service worker in the template | Only the manifest, so it installs; the service worker when a product works offline (`Q-26`) | The template |
| Q-28 | Whether Claude Design draws a board per screen from `sweep --content`'s data, or the templates are HTML pages on the design branch that read it ([the style](../modules/design/style.md#drawing-it)) | Claude Design first; the HTML templates when it cannot read a data file | Drawing a style from real content |
| Q-29 | Whether a change may be chained on another, its PR targeting the previous change's branch instead of the base, as CHG-058 was on CHG-057. The branch check refuses any target but the base ([`ARCH-06`](../foundations/architecture/branches.md#creating-a-branch)) | Yes, as plain chained PRs: the check accepts a target that is a change branch with its PR open; the PR names its chain and the order to merge; GitHub retargets it to the base when the branch below is deleted at its merge. GitHub's native stacks need a linear history to merge, which a merge commit does not give (`Q-30`, [`MKT-39`](../foundations/market/branching-and-merging.md)) | Chained changes passing the branch check |
| Q-30 | How a change's PR merges into the base: a merge commit, a squash or a rebase | A merge commit: each task stays one commit with its ID, its **Spec** section and the hash its checklist names ([`ARCH-15`](../foundations/architecture/tracker.md#the-tasks)). A squash folds the tasks into one, gathers every co-author ([`DEC-32`](../decisions/DEC-32-one-pr-per-stage.md)) and makes the chained PRs above it conflict; a rebase changes the hashes the checklist names ([`MKT-39`](../foundations/market/branching-and-merging.md)) | The base's protection (`Q-32`); `pedd init` |
| Q-31 | The title of a commit that is not a task: its types, its scope, and whether a check holds it | `<type>(<module or area>): <what changed, as a sentence>`, with commitlint's conventional types (`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`) plus `spec`; a request's first commit stays `CHG-nnn · request: <slug>`. Checked by `pedd check` on the PR: GitHub holds a message pattern only on Enterprise ([`MKT-39`](../foundations/market/branching-and-merging.md)) | A commit check in CI |
| Q-32 | Which rules protect the base, and whether `pedd init` sets them | Classic branch protection, since rulesets need a public repo on the Free plan: a PR to merge; the `pedd` check required; `/approve` from the team, asked again on each push ([`ARCH-13`](../foundations/architecture/review.md#the-persons-last-step)); no force push or deletion; head branches deleted on merge, which retargets the chained PRs (`Q-29`); no linear history (`Q-30`). Printed by `init` as commands, as `Q-24` proposes ([`MKT-39`](../foundations/market/branching-and-merging.md)) | Going public; `pedd init` |
