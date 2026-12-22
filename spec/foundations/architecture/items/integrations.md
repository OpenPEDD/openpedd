---
title: Integrations
description: An item of Architecture · who the product connects with, and what is exchanged
owner: Kevin
version: "1.1"
updated: "2026-12-21"
---

# Integrations

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Who the product connects with, and what is exchanged |
| **Its elements** | Each provider: what it is used for, its sandbox and limits, and whether there is access; then its operations, what goes in and out and what happens when it fails |
| **Needs first** | [Processes](processes.md), [Use Cases](use-cases.md), [System Structure](system.md) |
| **Opens** | Each provider from the processes, the use cases that need a sequence and the system, at the start, so a missing access is found early; its operations with each PRD, from the entities, permissions, authentication, data and environments |
| **Done when** | Every provider has access confirmed, and every operation says what happens when it fails |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Who it connects with, and what is exchanged. Decided by: the client and the team | `answered` |
| Source | [Processes](processes.md), [Use Cases](use-cases.md), [System Structure](system.md), and the client | `answered` |
| Transformation | Each outside party a process or a use case names becomes a provider; each different thing exchanged with it, an operation. Access is asked for at the start | `answered` |
| Standard | [The form](#the-form). Every operation says what happens when it fails, and when it arrives twice | `answered` |
| View | A card per provider, opened from its box in the [system](system.md): its operations, and the sequence of each | `answered` |
| Freshness | A provider changes its version, price or limits, or an access expires. `architect` edits it; the [code review](../code-review.md) reads it | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

**A card per provider**, in `Integrations` (`INT-nn`):

| Field | Filled | What is asked |
|---|---|---|
| What for · used by | Proposed | — |
| Credential | Asked | Whose account is it? |
| Access | Asked | `confirmed`, with the date it was tried, or `missing`, with who gets it |
| Sandbox · limits · price | Read | — From its documentation, with the date |
| Personal data it receives | Proposed | — Which, what for and in which country |

**Its operations**: an endpoint, a tool, a resource or a prompt of our MCP, a notice in or out, or a call to the other's system.

| Field | What it says |
|---|---|
| Action | One of [Permissions](permissions.md); never a permission of its own |
| Receives and returns | With an example |
| If it fails | How long it waits, how many times it tries again, and who is told |
| If it repeats | How it is recognized, so it is not done twice |
| Sequence | One per different exchange, not per endpoint |

A notice says besides its signature, who tries again and until when, and how a lost one is recovered. A tool says whether it only reads, deletes or asks to confirm: a help for the agent, not a protection.

## When there is no access yet [#no-access]

**Only what uses it stops.** It is defined all the same, and not built until the access was tried. The rest goes on.

## When it does not answer [#no-answer]

**The person goes on working**: it stays pending and is tried again by itself. After the tries its card says, someone is told. It stops the person only when
nothing can follow without the answer, such as a charge.

## What is checked [#checks]

| Found | By |
|---|---|
| A provider `missing` its access, used by a change about to be built | `architect`, before it closes; **to build:** `pedd check`, warns |
| An operation with nothing for *if it fails* or *if it repeats* | `verify` |
