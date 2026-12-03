---
title: Stage
description: ENT-10 · One step of the cycle
owner: Kevin
version: "1.2"
updated: "2026-12-03"
---

# ENT-10 · Stage

A stage is one step of the cycle, with one responsibility. Each one is a module in `modules/`, and
the order and the moments a person decides are in [`modules/cycle`](../../modules/cycle/prd.md).
There are four, and two optional ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)).

| Field | What it holds |
|---|---|
| `name` | `specify` · `design` · `build` · `verify`; optional: `publish` · `measure` |
| `mode` | See below |
| `inputs` | What it needs to start, and where it comes from |
| `context_pack` | What its agent reads, with its token budget ([`ENT-13`](context-pack.md)) |
| `outputs` | What it leaves; a test carries the ID of the criterion it covers |
| `judge` | Who reviews it and what has to pass ([`ENT-12`](judge.md)) |
| `person` | Where a person decides, if anywhere: approving the definition on the pull request after `specify`, picking the mockup in `design`, merging after `verify` |
| `skills` · `agents` · `tools` | What it runs with ([`ARCH-04`](../architecture/agents.md)); each skill with what it reads and what it leaves |

| `mode` | Means | Stages |
|---|---|---|
| `interactive` | A person and the AI work together; the person is in the 80 too | `specify` (with `--map` and `--business`) · `design` |
| `delegated` | The AI works alone, with a judge | `build` · `verify` · `publish` · `measure` |

`verify` ends with a person: they read its findings in the pull request and merge, or send it back.

Every stage's PRD has the same sections: what it is, inputs, context pack, procedure, outputs, judge,
what to keep in mind, skills, agents and tools, per track, and sources.

**Every input of a stage is read by at least one of its skills, and every output is left by at
least one.** So each skill can be checked on its own, and a stage input that no skill reads is a gap
in the stage.
