---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Kevin
version: "1.16"
updated: "2026-12-09"
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](../foundations/rules/writing.md#rule-08)).
Closed so far: `Q-01` to `Q-06`, `Q-10`, `Q-11`, `Q-20` and `Q-29` to `Q-34` (`DEC-01` to `DEC-06`, `DEC-10`, `DEC-40`, `DEC-11`, [`DEC-55`](../decisions/DEC-55-chains-merges-commits-base.md), [`DEC-56`](../decisions/DEC-56-urgent-fix-and-rulesets.md)); `Q-12`, `Q-13` and `Q-23` (the ID hash, anchors and the weight table's cells) went with what they asked about ([`DEC-49`](../decisions/DEC-49-lean-records.md)).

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
| Q-28 | Whether Claude Design draws a board per screen from `sweep --content`'s data, or the templates are HTML pages on the change branch that read it ([the style](../modules/design/style.md#drawing-it)) | Claude Design first; the HTML templates when it cannot read a data file | Drawing a style from real content |
| Q-35 | Whether the checks also run on each push to the base, or a merge queue tests each PR on what the base will be, since the base does not ask a branch to be up to date ([`ARCH-06`](../foundations/architecture/branches.md#protecting-the-base)) | The same checks on each push to the base, in the template's workflow, so a break between two green PRs is seen at once; a merge queue where the plan allows it and the team merges several PRs a day | The template's workflow; `pedd init` |
| Q-36 | Whether the template pins its GitHub Actions by commit SHA and ships a Dependabot config for the actions and npm, and how a branch a tool names, Dependabot's `dependabot/…` or Claude Code's `claude/…`, passes the branch check ([`ARCH-06`](../foundations/architecture/branches.md#the-branch)) | Both: a tag can be moved, and Dependabot keeps the pins current by PR. The branch check lets a `dependabot/` branch in as a `chore` that targets the base; a `claude/` branch is renamed to a change branch, by `git branch -m`, before its PR, since `pedd branch rename` finds only change branches | The template's workflow; the branch check |
| Q-37 | How a package version is released: a tag and a GitHub release per version, and whether `@openpedd/cli` and `@openpedd/reader` are published to npm | A tag `<package>@<version>` and a release, from `CHANGELOG.md`, on each merge that changes a version; published to npm from CI with provenance once the MVP ships (`Q-14`) | Installing `pedd` outside this repo |
| Q-38 | Whether the template ships a PR template with the `Spec` section ([`RULE-10`](../foundations/rules/cycle.md#rule-10)) and the `Chain:` line ([`ARCH-06`](../foundations/architecture/branches.md#a-chained-change)) | A PR template with both, and the `Chain:` line left out when the PR targets the base | The template |
| Q-39 | Whether production's database is backed up right before each migration runs, and how a restore is proven ([`ARCH-08`](../foundations/architecture/release.md#migrations)) | The pipeline takes a backup, or a point-in-time mark, before it migrates, and keeps it for the watch window; a restore is rehearsed on a copy on a schedule set in `workspace.yaml` | Migrations; rolling forward after a migration |
| Q-40 | Which deterministic security checks run on every PR, beside the security judge: static analysis, secrets in the commits, vulnerable dependencies ([the security finding](../foundations/architecture/review-lenses.md#security-findings), [`MKT-19`](../foundations/market/security-audit.md)) | Semgrep, or CodeQL where the plan allows it; a secret scan of the PR's commits; the package manager's audit. A critical or high finding fails the PR; a lower one goes to the judge | The template's workflow; the security judge |
| Q-41 | Whether the licenses of a product's dependencies are checked, and against which list | A check that lists each dependency's license and fails on one outside the list kept in `workspace.yaml`: permissive licenses by default, a copyleft one asked of a person | The template; `pedd check` |
| Q-42 | What is recorded after production breaks: what happened, why no check caught it, what is added ([`ARCH-08`](../foundations/architecture/release.md#when-production-breaks)) | A note in the urgent fix's issue, about the system and not a person: the timeline, the cause, the check that would have caught it. Each finding becomes a test, a rule or a `Q` before the issue closes | The urgent fix; the tracker |
