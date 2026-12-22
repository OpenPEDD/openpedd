---
title: General Requirements
description: An item of Product · how well the system must perform, and how that is measured
owner: Kevin
version: "1.2"
updated: "2026-12-22"
---

# General Requirements

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | How well the system must perform, and how that is measured |
| **Its elements** | Each requirement for the whole system: its quality, what the system shall do, and how it is measured |
| **Needs first** | [Goal](goal.md), [Roles](roles.md), [Processes](processes.md) |
| **Opens** | From the goal, the roles, and the processes, whose frequency says how much it must bear |
| **Done when** | Every requirement has a number and the way it is measured |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | How well it must perform. Decided by: the client | `answered` |
| Source | [Goal](goal.md), [Roles](roles.md), [Processes](processes.md), the [Initial Assessment](initial-assessment.md); the client, asked with situations, not numbers | `answered` |
| Transformation | The defaults below are proposed with their numbers. Each one is asked as a situation (*if it stops on a Tuesday morning, what happens?*), and the client changes what it needs. The load is worked out from how often each process runs. A quality of one module only goes to its PRD | `answered` |
| Standard | [The form](#the-form). Each requirement has its number and how it is measured | `answered` |
| View | [The table by quality](#the-view) | `answered` |
| Freshness | A process grows, a new role or channel arrives, or production misses a number. `specify` writes the new value; `verify` measures it | `answered` |

Decided by Kevin ([`DEC-66`](../../../decisions/DEC-66-six-items.md)).

## The form [#the-form]

`foundations/quality.md`, the `Quality Standards` ([`ENT-02`](../../domain/foundation.md)), as `NFR-SYS-nn`. **Proposed** with the defaults · **asked** as a situation · **calculated** from the processes.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| `Quality` | Proposed | — One of ISO/IEC 25010's ([`MKT-18`](../../market/quality-and-risk.md)) | Nothing is left out |
| `The system shall` | Proposed · Asked | What would be a problem? | The requirement |
| The number | Proposed · Calculated | If it took twice as long, would anyone mind? | Its test |
| `Measured by` | Proposed | — A test, a load test, a monitor | Knowing it holds |
| Confirmed by | Asked | — The client, by name | Who can change it |

## The defaults [#the-defaults]

| Quality | Proposed | Source |
|---|---|---|
| Speed | The main content shows in 2.5 s and each action answers in 0.2 s, at the 75th percentile | [web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds) |
| Accessibility | WCAG 2.2 AA: keyboard and screen reader | [`RULE-32`](../../rules/interface.md#rule-32) |
| Recovery | Back the same day, at most a day of data lost; less only with point-in-time recovery, paid apart | [`ARCH-08`](../release.md#migrations) |
| Load | The busiest process's runs a day, times three | The processes |
| Languages | Those of the [Goal](goal.md) | The goal |

The recovery numbers are our own criterion, from a daily copy.

## What is checked [#checks]

| Found | By |
|---|---|
| A requirement that says *fast* or *many* with no number, or has no `Measured by` | `pedd check`, `complete`: a warning ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)) |
| A default nobody confirmed | `complete`, a warning, until the client confirms or changes it |
| A number production misses | The project's monitor; `verify` reads it |

## The view [#the-view]

One row per quality: how many requirements it has and whether they hold. Open, each requirement's situation, its number and its last measure ([SEI's quality tree](https://www.sei.cmu.edu/documents/652/2001_005_001_13862.pdf)).
