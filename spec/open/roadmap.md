---
title: Roadmap
description: What comes next, in order
owner: Kevin
version: "1.3"
updated: "2026-12-03"
---

Reclee is the first user and the test bench: each step is validated against a real spec that
already has the problem. Tasks live in the tracker project **OpenPEDD**.

| # | Step | Leaves |
|---|---|---|
| 1 | **Bootstrap this spec** from the working drafts | `spec/`, within budget |
| 2 | **Reserve the name**: domains, GitHub org, npm, trademark search | The name protected |
| 3 | **Requirements for the MVP modules** (`Q-14`): `FR`, `NFR` and `AC` for `workspace`, `specify`, `pedd check`, MCP and reader | PRDs `specified` |
| 4 | **The first client**: a project started from `template/`, defined with `/specify-interview`; other skills written as that work needs them | A client's spec, within budget, passing `npm run check` ([template](../modules/workspace/baseline.md#the-project-template)) |
| 5 | **First code**: generalize Reclee Spec's reader, six checks and MCP, with Reclee as the first preset | `pedd check` running on Reclee Spec and on this spec, unchanged |
| 6 | **Criteria and their tests**: `pedd check` fails on a criterion being built with no test named with its ID, and `pedd status` ([`DEC-49`](../decisions/DEC-49-lean-records.md)) | Where the product stands, in the terminal |
| 7 | **MCP** with `get_context_for` | Agents use it instead of Reclee's current MCP |
| 8 | **Minimal Cloud**: GitHub App, dashboard, tracker sync | The first thing that is charged |
