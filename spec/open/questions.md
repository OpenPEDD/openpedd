---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Kevin
version: "1.7"
updated: "2026-12-03"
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
