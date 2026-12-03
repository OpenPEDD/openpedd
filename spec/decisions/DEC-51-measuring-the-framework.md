---
title: "DEC-51 · Each piece of the framework is judged by the rule of its kind, tested with drills, and turned off before it is removed"
description: Use and effect alone punish what works in silence; frequent, insurance and reference pieces are each measured their own way, from data the project already writes
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# DEC-51 · Each piece of the framework is judged by the rule of its kind, tested with drills, and turned off before it is removed

**Date:** 2026-12-03

Judges, views, PRD sections, diagrams, stages and commands get added and cut again and again
([`DEC-46`](DEC-46-lean-definition.md) to [`DEC-50`](DEC-50-architect-and-locked-tests.md)). The rule that
decides is [Reviewing the framework](../foundations/architecture/framework-review.md) (`ARCH-27`).

| Considered | Why not alone |
|---|---|
| Use: how often a piece is opened or run | A piece that works in silence (the security view, a check that never fails) looks dead |
| How often it changes | A document that does not change is stable, not useless, if it is read |
| Effect: findings accepted, bugs that escaped | Right for a judge; an insurance piece may catch nothing for months because nothing was wrong |

**Decided:**

| What | Why |
|---|---|
| Three kinds of piece, each with its own rule: **frequent** by use and precision, **insurance** by drills and escapes, never by use, **reference** by who reads it | Each fails differently, so each is measured where it fails |
| **Drills**: a known defect planted on purpose on a throwaway branch, once a month, and whether the piece caught it (`pedd pieces drill`) | The only way to know an insurance piece works without waiting for the bug |
| **Turned off before removed**: a piece the numbers condemn is off for a few changes, compared with the rest; it goes only if nothing worsens | The numbers point; the trial decides |
| **A window**: no frequent piece is judged before 10 changes | A new piece has no history yet |
| **Read where it already is**: step events, view opens, drills, the PR's threads, bugs naming their `FR` | No record kept by hand ([`DEC-49`](DEC-49-lean-records.md)) |
| A monthly review of `pedd pieces`, one row per piece, with its decision | It is how this cycle of adding and cutting stops being taste |
