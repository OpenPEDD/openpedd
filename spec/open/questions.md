---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Kevin
version: "1.13"
updated: "2026-12-09"
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](../foundations/rules/writing.md#rule-08)).
Closed so far: `Q-01` to `Q-06`, `Q-10`, `Q-11`, `Q-20` and `Q-29` to `Q-32` (`DEC-01` to `DEC-06`, `DEC-10`, `DEC-40`, `DEC-11`, [`DEC-55`](../decisions/DEC-55-chains-merges-commits-base.md)); `Q-12`, `Q-13` and `Q-23` (the ID hash, anchors and the weight table's cells) went with what they asked about ([`DEC-49`](../decisions/DEC-49-lean-records.md)).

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
| Q-33 | In an urgent fix, how its PR back to the base survives the head branch being deleted when its PR into production merges ([`ARCH-08`](../foundations/architecture/release.md#when-production-breaks), [`DEC-55`](../decisions/DEC-55-chains-merges-commits-base.md)) | Open both PRs before merging into production, after checking whether GitHub keeps a branch that is the head of another open PR; if it does not, the way back is a PR from a branch cut from production after the merge | The urgent fix |
| Q-34 | Whether a public repository protects its base with rulesets instead of the classic branch rules, OpenPEDD's own included ([`ARCH-06`](../foundations/architecture/branches.md#protecting-the-base)) | Rulesets where the repository is public or the plan allows them: they stack, readers see them, and they can require the merge method; the classic rules otherwise. `pedd init` prints the one that applies ([`MKT-39`](../foundations/market/branching-and-merging.md)) | `pedd init`; protecting this repository's `main` |
