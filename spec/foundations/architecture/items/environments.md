---
title: Environments
description: An item of Architecture · which copies there are, where each runs, and how it recovers
owner: Kevin
version: "1.1"
updated: "2026-12-21"
---

# Environments

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Which copies there are, where each runs, and how it recovers |
| **Its elements** | Each environment: where it runs, what it holds, and how it is recovered and in how long |
| **Needs first** | [Goal](goal.md), [General Requirements](general-requirements.md), [System Structure](system.md) |
| **Opens** | From the goal's budget, the general requirements, which say how long a recovery may take, and the system |
| **Done when** | Every block of the system runs somewhere in each environment, with its recovery |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Where it runs, and how it recovers. Decided by: the team | `answered` |
| Source | [Goal](goal.md), [General Requirements](general-requirements.md), [System Structure](system.md), and the team | `answered` |
| Transformation | From the blocks: each one is given a place in each environment. What a recovery may take and lose comes from the general requirements | `answered` |
| Standard | [The form](#the-form). Each has its own data and keys, and the same blocks; what changes between them is the configuration, never the code | `answered` |
| View | The drawing of the [system](system.md), with the environment picked; beside it, the table of what changes from one to the other | `answered` |
| Freshness | A block, a provider or its plan changes, or a restore was not rehearsed this quarter. `architect` edits it; the [code review](../code-review.md) reads it | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

| Environment | What for | Data |
|---|---|---|
| Local | Each one works on their branch | Made up |
| [Preview](../release.md#the-preview) | One development, tried on its own; it goes when it merges | Made up |
| Development | The base, `dev`: the team and the client try before it goes out | Made up |
| [Release](../release.md#a-release), optional | What goes out next, tried whole | Its own |
| Production | `main`: the real system | Real |

How a change goes from one to the next is [`ARCH-08`](../release.md#the-promotion). A project without one of them says why. Per environment, where each block runs. And at least for production:

| Field | Filled | What it says |
|---|---|---|
| Copies | Proposed | How often, whether files are included, and **when a restore was last tried** |
| Who is told | Asked | **One person of the team, by name**. The client, only when it affects them |
| What is watched | Proposed | What sets off a notice: only what asks for something to be done |
| Keys | Proposed | Name, who holds it, how often it changes. Never its value |

## Before real data [#real-data]

**Production never holds real data on a database's free plan**. Before it goes out it moves to the paid one, from USD 25 a month
at Supabase (2026-12-20), at the client's cost, **and the client is told in the proposal**.

## What is checked [#checks]

| Found | By |
|---|---|
| Real data on a free plan, no name to tell, or a restore never tried | `publish`, before the first launch; then the code review |
| A block with no place in an environment | `architect`, before it closes |
