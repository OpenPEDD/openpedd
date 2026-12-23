---
title: Definition status and architecture research
description: MKT-46 · How tools say what is left to define in a change, and how they research its architecture before recommending. Surveyed 2026-12-23
owner: Kevin
version: "1.0"
updated: "2026-12-23"
---

# MKT-46 · Definition status and architecture research

Surveyed on 2026-12-23 for [`DEC-79`](../../decisions/DEC-79-definition-checklist.md). Every row was read that day, in the
project's code or issues on GitHub.

| Tool | Source | How it says what is left | How it researches the architecture | Breaks or leaves out |
|---|---|---|---|---|
| OpenSpec | [`artifact-graph/spec.md`](https://github.com/Fission-AI/OpenSpec/blob/main/openspec/specs/artifact-graph/spec.md), `src/commands/workflow/status.ts`; issues #1084, #1519 | `openspec status --change`: a graph of files, each with what it requires; those whose sources exist are ready, the first is the next step; `--all` for every change | A `design.md` after the proposal; no research step | **A file that exists counts as done**, empty or half written (#1084). Readiness is not measured (#1519) |
| Spec Kit `/plan` | [`templates/commands/plan.md`](https://github.com/github/spec-kit/blob/main/templates/commands/plan.md) | None: each command hands over to the next | **Phase 0**: every unknown, dependency and integration of the feature becomes a research task; `research.md` keeps, for each, the decision, why, and the alternatives | It decides and goes on: nobody is asked between research and design |
| BMAD, architect | [`help/architect.md`](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/skills/method/bmad-agent-architect/help/architect.md), `rubric-architecture.md`, `bmad-deep-recon/help/research.md` | Each section: decided, deferred with its owner, or an open question | Checks each decision against the numbers of the PRD; technologies and versions checked on the web or the project, else marked *from memory*. Its research gives facts and **no recommendation**: the reader decides | A role and twelve templates; heavy for a small team |

## What it shows

| Finding | From |
|---|---|
| The next step is computed from what each piece needs, never kept by hand | OpenSpec |
| Existing is not finished: what closes a piece is its answer, or the reason it has none | OpenSpec #1084, #1519 |
| Research starts from the unknowns of what was defined, not from a list of technologies | Spec Kit |
| Each choice keeps its alternatives | Spec Kit, BMAD |
| A choice is checked against the numbers the definition set, and a fact against its source of today | BMAD |
| None of them waits for the business and the product to be defined before opening the architecture, nor shows both in one list | All |
