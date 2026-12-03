---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Kevin
version: "1.9"
updated: "2026-12-03"
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](../foundations/rules/writing.md#rule-08)).
Closed so far: `Q-01` to `Q-06`, `Q-10`, `Q-11` and `Q-20` (`DEC-01` to `DEC-06`, `DEC-10`, `DEC-40`, `DEC-11`).

| # | Question | Proposal | Blocks |
|---|---|---|---|
| Q-12 | The file format: Markdown or MDX, the syntax of ID blocks (`Requirement`, `Contract`, `AC`) and of anchors | — | The index |
| Q-13 | What is normalized when computing an ID's hash | — | The index |
| Q-14 | The scope of the MVP: which stages and adapters ship first | `workspace`, `specify`, freshness (index, hash, `pedd status`), MCP and reader | The roadmap |
| Q-15 | OpenPEDD Cloud pricing and plans | Lives in `openpedd-cloud` | — |
| Q-16 | The visual identity | Distinct from OpenSpec and OpenSDD (`DEC-01`) | The public launch |
| Q-17 | CLI telemetry: none, opt-in or opt-out | — | The first release |
| Q-18 | Project governance: CLA, `CONTRIBUTING`, code of conduct, who merges | — | Going public |
| Q-19 | Trackers besides Linear (Jira, GitHub Issues), and when | — | — |
| Q-21 | OpenPEDD's north-star metric | Products whose spec stays `fresh` week over week, or bugs found at acceptance that the spec already covered | `BIZ-05` |
| Q-22 | How `pedd init` detects the stack: Specfy's Stack Analyser or its own rules | Stack Analyser, tried on Reclee first (`MKT-02`) | `pedd init` |
| Q-24 | Whether `pedd init` commits what it writes and creates the base branch (`branches.base`) on the remote, or leaves both to the person | Leave both: print the commands, so what it wrote is reviewed first ([Writing safely](../modules/workspace/prd.md#writing-safely)) | The Cloud reading the spec of a project started with `init` |
| Q-25 | Whether a change with screens also needs the approval of the `accessibility-specialist` or the `content-designer`, and the branding change that of the `brand-designer`, when the team has one, besides `design-merge` | No: their findings reach the gate through the judges and the `Delta Report` ([`DEC-44`](../decisions/DEC-44-team-roles.md)) | Counting `/approve` per role (`FR-WSP-16`) |
| Q-26 | Whether a write made offline is queued on the device and sent when the signal returns, or fails and is retried by hand ([`RULE-47`](../foundations/rules/mobile.md#rule-47)) | Retried by hand until a product needs offline work; a queue needs conflict handling ([`RULE-41`](../foundations/rules/interaction.md#rule-41)) | Offline writes |
| Q-27 | Whether a product is an installable app by default: a manifest and a service worker in the template | Only the manifest, so it installs; the service worker when a product works offline (`Q-26`) | The template |
| Q-28 | Whether Claude Design draws a board per screen from `sweep --content`'s data, or the templates are HTML pages on the design branch that read it ([the style](../modules/design/style.md#drawing-it)) | Claude Design first; the HTML templates when it cannot read a data file | Drawing a style from real content |
| Q-23 | The cells of the weight table and the fan-out threshold (`ARCH-23`) | The first cut as written; reviewed after ten changes, from the decisions per weight | Trusting the `low` to one reply |
