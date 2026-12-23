---
title: "DEV-072 · Where a piece is looked for: definition"
description: The request — design looks for a component before building it, and shows the person what it found
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
---

# DEV-072 · Where a piece is looked for

**Scope:** the order in which `design` looks for a component the catalog lacks, what it checks, and how it is chosen.
**Track:** `full`, on `feat/design-search`. Documents and skills only: no code.

## What was asked

Kevin, 2026-12-22: before a client's first screens, `design` should look in the project's components, then in the library it
chose, then in other open source, and only then build; and show the options with a recommendation.

## Items

| Item | State | Client's words |
|---|---|---|
| The order, the five checks and the options a person chooses from | done | — |
| `/design` and `/design-variants` follow it | done | — |

## Decisions

[`DEC-74`](../../decisions/DEC-74-where-a-piece-is-looked-for.md).
