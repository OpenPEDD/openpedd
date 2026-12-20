---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Kevin
version: "1.19"
updated: "2026-12-20"
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](../foundations/rules/writing.md#rule-08)).
Closed so far: `Q-01` to `Q-06`, `Q-10`, `Q-11`, `Q-20` and `Q-29` to `Q-34` (`DEC-01` to `DEC-06`, `DEC-10`, `DEC-40`, `DEC-11`, [`DEC-55`](../decisions/DEC-55-chains-merges-commits-base.md), [`DEC-56`](../decisions/DEC-56-urgent-fix-and-rulesets.md)); `Q-12`, `Q-13` and `Q-23` (the ID hash, anchors and the weight table's cells) went with what they asked about ([`DEC-49`](../decisions/DEC-49-lean-records.md)); `Q-16` to `Q-19` and `Q-21` ([`DEC-62`](../decisions/DEC-62-project-open-to-others.md)); `Q-22`, `Q-24` to `Q-28` and `Q-35` to `Q-38` ([`DEC-63`](../decisions/DEC-63-technical-defaults.md)).

| # | Question | Proposal | Blocks |
|---|---|---|---|
| Q-14 | The scope of the MVP: which stages and adapters ship first | `workspace`, `specify`, `pedd check` with criteria and their tests, `pedd status`, MCP and reader | The roadmap |
| Q-15 | OpenPEDD Cloud pricing and plans | Lives in `openpedd-cloud` | — |
| Q-39 | Whether production's database is backed up right before each migration runs, and how a restore is proven ([`ARCH-08`](../foundations/architecture/release.md#migrations)) | The pipeline takes a backup, or a point-in-time mark, before it migrates, and keeps it for the watch window; a restore is rehearsed on a copy on a schedule set in `workspace.yaml` | Migrations; rolling forward after a migration |
| Q-40 | Which tools make the fixed checks of the [code review](../foundations/architecture/code-review.md), on every PR and over the whole code ([`MKT-19`](../foundations/market/security-audit.md)), and how often the whole code is reviewed | Semgrep, or CodeQL where the plan allows it; a secret scan; the package manager's audit. A critical or high finding fails the PR; a lower one goes to the judge. The whole code, once a month and before a launch | The template's workflow; building the code review |
| Q-41 | Whether the licenses of a product's dependencies are checked, and against which list | A check that lists each dependency's license and fails on one outside the list kept in `workspace.yaml`: permissive licenses by default, a copyleft one asked of a person | The template; `pedd check` |
| Q-42 | What is recorded after production breaks: what happened, why no check caught it, what is added ([`ARCH-08`](../foundations/architecture/release.md#when-production-breaks)) | A note in the urgent fix's issue, about the system and not a person: the timeline, the cause, the check that would have caught it. Each finding becomes a test, a rule or a `Q` before the issue closes | The urgent fix; the tracker |
