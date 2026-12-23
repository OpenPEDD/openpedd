---
title: trace
description: pedd status — where every PRD and requirement stands, and which criteria lack a test, read on demand
owner: Kevin
version: "1.5"
updated: "2026-12-23"
status: draft
---

# `trace`

## Frame

Whoever defines the product asks *where does this stand*, and gets the answer from one command,
without opening the tracker or the code host. It reads the spec and git when asked, and ends with
the status of the product on screen. `pedd trace` and the chain of each requirement are gone: git and
the pull request are the record, and each criterion has its test
([`DEC-49`](../../decisions/DEC-49-lean-records.md)).

## Out of scope

Watching continuously, across tools and over time: that is OpenPEDD Cloud
([`BIZ-04`](../../foundations/business/open-core.md)). Where a client's work stands, as a map, is the
`stages` view of `pedd view` ([`DEC-47`](../../decisions/DEC-47-lean-views.md)).

## Flows

| Flow | Is |
|---|---|
| `F0` · Status of the definition | `pedd status`: each item written, missing or held where the spec cannot tell, how many of the 19, and the next [derivation](../../foundations/architecture/derivations.md), with what it decides and who confirms it; `pedd status DEV-nnn`, the same of [a development](../../foundations/architecture/checklist.md); then the requirements by status, and how many have a test for every criterion. **This is what runs today** |
| `F1` · Status of the product | `pedd status`: product → modules → PRDs, each with its status ([`ENT-03`](../../foundations/domain/requirement.md#lifecycle)), how many modules are still `unmapped`, and each criterion with no test named with its ID; `--module`, `--prd` to narrow |
| `F2` · Cost | `pedd status --cost`: what each change spent, from the agents' telemetry ([`ARCH-11`](../../foundations/architecture/pipeline.md#cost-per-change)) |
| Exception · Module or PRD not found | Says so, and suggests the closest names |

Each item is shown as written, with its ID in parentheses
([`RULE-20`](../../foundations/rules/cycle.md#rule-20)). How long each stage took in people is
`pedd time`, from the step events ([`ENT-23`](../../foundations/domain/trace-event.md#human-time)).
