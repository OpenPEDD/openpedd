---
title: Seed Data
description: A record of Architecture · what is brought in from before, how it is transformed, and who validates it
owner: Kevin
version: "1.1"
updated: "2026-12-21"
---

# Seed Data

A record of **Architecture** in [the map of a definition](../definition-map.md): dated, and never changed after; it may not apply.

| | |
|---|---|
| **Answers** | What is brought in from before, how it is transformed, and who validates it |
| **Its elements** | Each source, its cut-off date, how each field maps to the data, and who validated the load |
| **Needs first** | [Initial Assessment](initial-assessment.md), [Entities](entities.md), [Data](data.md) |
| **Opens** | When there is data from before. When there is none, it is marked *not applicable*, with its reason |
| **Done when** | The load ran once, at its cut-off date, and the client validated it |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | What is brought in, and how. Decided by: the client | `answered` |
| Source | [Initial Assessment](initial-assessment.md), [Entities](entities.md), [Data](data.md), and the client | `answered` |
| Transformation | From each spreadsheet or system before: a program reads it and lists what does not add up; the client says which is right; the rest is mapped, field by field | `answered` |
| Standard | [The form](#the-form), and [how it is loaded](#loading) | `answered` |
| View | One row per source, with what came in, what did not and why, and its totals beside those of the source | `answered` |
| Freshness | Never stale: a record is corrected only when it was wrong | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

| Field | Filled | What is asked |
|---|---|---|
| Entity | Proposed | — |
| Source | Asked | Where is it today? |
| How each field maps | Proposed | — |
| What does not add up | Read, by a program | Which of these two is right? |
| Who validates, and against which total | Asked | Who can tell that it arrived right? |
| Cut-off date | Asked | From which day is the spreadsheet no longer used? |

## What is brought [#what]

| Brought | Left in the source, to look up |
|---|---|
| What is open: orders, debts | What is already closed |
| Balances, at the cut-off date | The movements behind them |
| Lists: clients, products, prices | Those no longer used |

## How it is loaded [#loading]

1. **The client corrects the data**, from a list we give them. We never guess about their business.
2. **A rehearsal**, on a copy, with all of it. What failed is corrected.
3. **On a fixed day everything is moved**, and the spreadsheet stays read-only. The two are never used at once.
4. **It is accepted when the totals match** the source's, and who validates says so, with the date.

It is work of the project like any other: it is estimated and takes its place in the queue.

## What is checked [#checks]

| Found | By |
|---|---|
| A total that differs from the source's | The program that loads it: it stops, and nothing is left half loaded |
| A load with no rehearsal, or nobody who validated it | `publish`, before the launch |
