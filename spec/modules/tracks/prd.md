---
title: Tracks
description: Which stages each change runs: full, fix or chore, by what it touches
owner: Kevin
version: "2.1"
updated: "2026-12-03"
status: draft
---

# Tracks

**Three tracks, one process** ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md), [`DEC-50`](../../decisions/DEC-50-architect-and-locked-tests.md)). A change goes through
the same cycle; the stages with nothing to do are skipped, from what it touches. Small work is fast
because it runs only what applies to it.

## Which stages each change runs

| Track | For | `specify` | `architect` | `design` | `build` → `verify` | Merge |
|---|---|---|---|---|---|---|
| `full` | Anything that changes the spec: a new PRD, a story, a new integration, retiring a feature, or criteria and tests for what already works | ✓, the PRD or its edit | If it meets one of [its tests](../architect/prd.md#when-it-runs) | If something visible changes | ✓ | A person, after `verify` |
| `fix` | A bug the spec already covered | — | — | — | ✓ | A person, after `verify` |
| `fix --urgent` | A bug in production that cannot wait | — | — | — | `build`, deploy, then `verify` | A person, after deploy |
| `chore` | Technical work with no product ID | — | — | — | `build` | The team's normal code review |

## Branches

Every change gets one branch from the base and one pull request ([`ARCH-06`](../../foundations/architecture/branches.md)).
`fix --urgent` branches from production and merges back into the base ([`ARCH-08`](../../foundations/architecture/release.md)).

## Covering what already works [#the-cover-track]

A `full` change that adds the missing criteria of a running product and their tests, changing none of
its behavior. **Each test is proved by breaking the code it covers and seeing it go red**, since it
passes from the start ([`ARCH-10`](../../foundations/architecture/testing.md#covering-what-exists)).
Whatever turns out wrong opens a `Q` or a `fix`; a test that encodes a bug is not written.

## When a `fix` is not a `fix`

**A `fix` the spec did not cover becomes a `full`**: it is a gap, not a bug. A `fix` the spec did cover
counts in the cycle metric.
