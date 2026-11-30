---
title: "CHG-043 · Modern web guidance: summary for Kevin"
description: One page — whether to add Google Chrome's modern-web-guidance, where it goes in the cycle, and what is pinned
owner: Kevin
version: "1.0"
updated: "2026-11-29"
---

# CHG-043 · Modern web guidance

Stage: `specify`. Asked: whether Google Chrome's `modern-web-guidance` belongs in the framework, so
the agents in `build` write current web code. It does, but not as its README installs it: there the
agent searches the guides on its own while it works, which `build`'s pack does not allow.

| What | Where |
|---|---|
| What the tool is, how an agent reads it, its browser policy, its legacy scan and where it breaks; what was read only as a summary is marked *unverified* | [`MKT-20`](../../foundations/market/web-guidance.md) |
| **An extension, read by `plan` into the pack; `build` does not search.** Version and browser policy pinned in `workspace.yaml`; the legacy scan a warning in `verify`; telemetry off | [`DEC-36`](../../decisions/DEC-36-modern-web-guidance.md) |
| The pack gets a `guides` field | [`ENT-13`](../../foundations/domain/context-pack.md) |
| `plan` searches the guides for a task that touches HTML, CSS or browser JavaScript | [plan](../../modules/plan/prd.md#procedure), step 10 |
| `build` follows the guides in its pack and names them in the commit's Spec section | [build](../../modules/build/prd.md#keep-in-mind) |
| A recommended capability with screens, and its line in the template's `workspace.yaml` | [workspace](../../modules/workspace/prd.md#the-tools-of-each-stage) |

Not done: the tool was not run on any project, `pedd` does not read `tools.web_guidance` yet, and
`get_context_for` does not fill `guides`. Nothing here is measured.
