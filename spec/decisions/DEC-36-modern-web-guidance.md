---
title: "DEC-36 · Modern web guidance enters through the context pack; build does not search for it"
description: Where Google Chrome's modern-web-guidance goes in the cycle, what is pinned, and what its legacy scan may fail
owner: Kevin
version: "1.0"
updated: "2026-11-29"
---

# DEC-36 · Modern web guidance enters through the context pack; build does not search for it

**Date:** 2026-11-29

| What | Where it lives |
|---|---|
| **The tool**: `modern-web-guidance`, from the Chrome, Edge, Firefox and MDN teams; guides per use case with Baseline data, searched and retrieved by a CLI ([`MKT-20`](../foundations/market/web-guidance.md)) | An extension ([`DEC-25`](DEC-25-where-skills-live.md)), offered by `init` to projects with screens as a recommended capability ([workspace](../modules/workspace/prd.md#the-tools-of-each-stage)) |
| **Who searches**: `plan`, when it builds the pack of a task that touches HTML, CSS or browser JavaScript | [plan](../modules/plan/prd.md#procedure), step 10. The guides go in the pack's `guides` field, each with its ID and the guidance version ([`ENT-13`](../foundations/domain/context-pack.md)) |
| **Who does not**: `build` reads the guides in its pack and does not search for more; a guide it lacks is a technical question, like any missing context | [build](../modules/build/prd.md#keep-in-mind) |
| **What is pinned**: the CLI version and the browser policy (`Baseline widely available` by default, or `Baseline <year>`) in `workspace.yaml`; `pedd update` moves the version, never `@latest` in a run. Origin trials and volatile features stay off | `tools.web_guidance` in `workspace.yaml` |
| **The legacy scan**: over the files a change touches, in `verify`, as a warning. It never fails a check: it covers about a fifth of the guides and each finding carries its own rule for dropping it | [workspace](../modules/workspace/prd.md#the-tools-of-each-stage) |
| **Telemetry**: off, `DISABLE_TELEMETRY=1` in the runner's environment | Its search queries name what the product builds |

**Why:** the build pack has 12,000 to 20,000 tokens and holds nothing else ([`RULE-11`](../foundations/rules/cycle.md#rule-11)).
An agent that searches the guides while it builds breaks the budget, and two runs of one task could
read different advice from a corpus released every week. Read once in `plan`, at a pinned version,
the guide is part of what the task was given, and it can be traced. The scan is a warning because it
is partial and has false positives by its own account.
