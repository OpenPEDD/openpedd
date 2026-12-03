---
title: "DEC-49 · Git and the PR are the record; pedd keeps the commands a small team runs"
description: Deltas, reports, history.jsonl, the code index, trace events and the freshness of documents go; the spec changes in the change's PR; ten commands stay
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# DEC-49 · Git and the PR are the record; pedd keeps the commands a small team runs

**Closes:** `Q-12`, `Q-13`, `Q-23` (the ID hash, anchors and the weight table are gone) · **Date:** 2026-12-03

| Was | Now | Why |
|---|---|---|
| Deltas (`DLT-nnnn`), decided at `accept` | The spec is edited on the change branch ([`RULE-10`](../foundations/rules/cycle.md#rule-10)), each edit listed in the PR's `Spec` section; the person approves it at the merge | A file per proposed edit repeated what the diff shows |
| `Delta Report` · `Acceptance Report` | The PR's description and `verify`'s comment | The PR is where the person already reads |
| `history.jsonl` | `git log`; the frontmatter's `version` stays | Git records each version with its author and date |
| Code index | Gone | Agents search the code |
| Trace events, `spec-graph.json` | Gone; human time stays (`pedd step`, `pedd time`) | Credits are priced from it ([`DEC-43`](DEC-43-human-time.md)); the chain's other links did not change a decision |
| Freshness of every derived artifact | Each criterion has its test, named with its ID | The test is what fails when the definition and the code part |
| Help Center, API Reference, Walkthroughs, Release Notes | Under the optional `publish` | An MVP has no outside readers |
| Token budgets | A warning in `pedd check`, never a failure | A guide for short documents, not a gate |

| CLI | Commands |
|---|---|
| Stay | `init` · `install` · `update` · `doctor` · `check` · `view` · `status` · `branch` (a change's branch) · `step` · `time` |
| Go | `index` · `trace` · `impact` · `sweep` · `records` · `weigh` · `overlap` · `sync` · `land` · `adopt` · `launch` · `judges bench` · `workspace split` |

The commands that go served many changes in flight, their deltas and their records. MCP keeps
`search_spec` · `get_doc` · `resolve_id` · `list_ids` · `get_context_for`.

**Why:** git and the PR already keep who changed what, when and why. A second record by hand is one more
thing that goes stale.
