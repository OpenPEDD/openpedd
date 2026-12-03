---
title: Track
description: ENT-11 · The path a change takes through the cycle, by impact
owner: Kevin
version: "1.3"
updated: "2026-12-03"
---

# ENT-11 · Track

A track is the path a [`Change`](change.md) takes. **Every change goes through the same cycle, with no
exceptions to the rules**; the track only says which stages have something to do. Which stages run,
per track, is in [`modules/tracks`](../../modules/tracks/prd.md) ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)).

| Track | Is | A person decides |
|---|---|---|
| `full` | Anything that changes the spec: a new PRD, a story, criteria and tests for what already works | 3 times: the definition, the mockup, the merge |
| `fix` | A bug the spec already covered; `--urgent` deploys first and verifies after | Once: the merge |
| `chore` | Technical work with no product ID | The team's normal code review |

The track is computed from the IDs the change touches, and a person can force `full`. A `fix` that
turns out not to be covered by the spec becomes a `full`: it is a gap, not a bug.
