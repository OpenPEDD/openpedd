---
title: System Structure
description: An item of Architecture · which parts the system has inside, and how they connect
owner: Kevin
version: "1.2"
updated: "2026-12-23"
---

# System Structure

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What is inside the system: which blocks there are, and how they connect |
| **Its elements** | Front end, back end, the database, the jobs and the outside systems, with their connections; one `ADR` per choice with real options |
| **Needs first** | [Goal](goal.md), [Processes](processes.md), [General Requirements](general-requirements.md), [Modules](modules.md) |
| **Opens** | From the goal's constraints, the processes, the general requirements and the modules |
| **Done when** | Every module runs in a block, and every choice with real options has its `ADR` |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Which blocks there are and how they connect. Decided by: the team | `answered` |
| Source | [Goal](goal.md), [Processes](processes.md), [General Requirements](general-requirements.md), [Modules](modules.md), and the team | `answered` |
| Transformation | It starts from [our base](#base), [researched](../../../modules/architect/prd.md#research) once the other parts are settled. Each module, general requirement and restriction of the goal is tried on it; what does not fit changes a block, with its `ADR` | `answered` |
| Standard | [The form](#the-form), and [when something is a block or a connection](#criteria) | `answered` |
| View | One drawing: a box per block, an arrow per connection, the outside systems beyond the border | `answered` |
| Freshness | A module, a provider or a restriction of the goal changes, or the code gains a block. `architect` edits it; `verify` compares it with the code | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The base [#base]

| Block | Kind | Made with |
|---|---|---|
| Web app | UI | Next.js, on Vercel |
| Middleware | Control | Next.js |
| Back end | Back end | Next.js, on Vercel |
| Database | Data | Postgres, on Supabase, with [an ORM](data.md#orm) |

**It changes only for a written reason**: each difference has its `ADR`. A product that already exists starts from what it has.

## When it is one [#criteria]

| | It meets all |
|---|---|
| **Block** | Turned off, something stops · we answer for it, even hosted by another · it does one kind of work · it says what it is made with |
| **Connection** | It goes one way, from who asks to who answers · it says what for · how, and with which access · which controls it crosses, in order |

A library, a module and a folder are not blocks. An outside system goes beyond the border, with its card in [Integrations](integrations.md).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

| Table | Fields | Filled |
|---|---|---|
| Blocks | Block · kind · made with | Proposed, from the base |
| Connections | From · to · what for · how · through · with which access | Proposed |
| Access points | UI, API, MCP · who enters. All use the same logic | Asked: does another system, or an agent, need to enter? |
| Method of permissions | Roles · roles with scope · attributes · relationships: the simplest that is enough, picked after the [matrix](permissions.md) | Proposed |

## The controls of a request [#controls]

Every request crosses them, whatever its access point. Each project uses those it needs; another order says why.

| # | Control | If it does not pass |
|---|---|---|
| 1 | Attempts from this address or account | Wait |
| 2 | Identity, or the signature of an incoming notice | Sign in |
| 3 | Use by this person or key | Wait |
| 4 | Permission | It is not done |
| 5 | Valid data | Correct it |
| 6 | Credits: reserved before, charged when it worked, freed when it failed or the reserve expired | Buy |
| 7 | The logic | What was left halfway is undone |

Checking the balance and reserving is one operation: otherwise two requests at once spend the same.

## What is checked [#checks]

| Found | By |
|---|---|
| A module that runs in no block, or a difference with the base and no `ADR` | `architect`, before it closes |
| A block in the code that is not here | `verify` |
