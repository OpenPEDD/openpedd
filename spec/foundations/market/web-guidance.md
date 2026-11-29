---
title: Web platform guidance for agents
description: MKT-20 · How a coding agent is given current web platform practice and browser support, and what Google Chrome's modern-web-guidance does. Surveyed 2026-11-29
owner: Kevin
version: "1.0"
updated: "2026-11-29"
---

# MKT-20 · Web platform guidance for agents

Surveyed on 2026-11-29. Read in full: the `SKILL.md` and `package.json` of
`GoogleChrome/modern-web-guidance` at version 1.0.2 (2026-11-23), its repository listing and commit
history, and the first part of its README. **The rest of the README was read only as a summary**, and
what comes from it is marked *unverified*. Only this tool was surveyed; others are not compared here.

## The tool

| Field | What it is |
|---|---|
| **Who** | The Chrome, Edge, Firefox and MDN teams; source in `GoogleChrome/modern-web-guidance-src` |
| **What** | About 200 guides per use case (a dialog, a popover, container queries, passkeys, view transitions…), each with its Baseline status, over 269 web features |
| **How an agent reads it** | A skill tells the agent to run `search "<2–5 words>"`, then `retrieve <id>`, before writing HTML, CSS or browser JavaScript; it does not trigger for backend, CI or tooling. The agent ends with a section listing each guide it applied |
| **Browser policy** | By default a Baseline widely available feature needs no fallback; a project may set `Baseline <year>` or a browser floor, written in `AGENTS.md` or `CLAUDE.md`. It is policy text for the agent, not a CLI flag |
| **Legacy scan** | `legacy-scan <path> --json`: patterns to modernize, over about 20 % of the guides; each finding has `keepWhen` and `dropWhen` to triage it. No exit codes or CI use documented |
| **Gating** | Origin-trial and volatile features are found by `search` but refused by `retrieve`, unless `.mwgrc` allows them (*unverified*) |
| **Install** | `npx modern-web-guidance@latest install`, or as a Claude Code, Codex, Cursor or Gemini plugin; Node 22 or later |
| **Versions** | `npm` 1.0.2; the skill pins its corpus with `--skill-version` (`2026_11_16-268fb9ea`). Released weekly to every two weeks since May 2026 |
| **License** | Apache-2.0 for the code; CC-BY 4.0 for the guides (*unverified*) |
| **Telemetry** | Anonymous, when online: agent name, guide IDs and search queries; off with `DISABLE_TELEMETRY=1` (*unverified*) |

## Where it breaks

| Limit | For OpenPEDD |
|---|---|
| The agent searches on its own, while it works | It reads outside its pack, and the budget is no longer known ([`DEC-36`](../../decisions/DEC-36-modern-web-guidance.md)) |
| `@latest` in every call, and a corpus that changes weekly | Two runs of one task can get different advice |
| The scan is partial and has false positives | A warning, never a failure |
| Search queries leave the machine | They describe what the product builds |
