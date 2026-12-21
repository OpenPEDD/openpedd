---
title: Authentication
description: An item of Architecture · how each person gets in, through each access point
owner: Kevin
version: "1.3"
updated: "2026-12-21"
---

# Authentication

An item of **Architecture** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | How each person gets in, through each access point |
| **Its elements** | Each access point, and how each role signs in through it. The only place sign-in is written; what each role may do once in is [Permissions](permissions.md)' ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) |
| **Needs first** | [Roles](roles.md), [System Structure](system.md), [Environments](environments.md) |
| **Opens** | From the roles, the system and the environments |
| **Done when** | Every role has a way in through every access point it uses |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | How each one gets in. Decided by: the team | `answered` |
| Source | [Roles](roles.md), [System Structure](system.md), [Environments](environments.md), and the team | `answered` |
| Transformation | From the roles and the access points: one row per access point, and in it how each role gets in. The team asks the client how their people work: with a mail of their own, on a phone, on a shared device | `answered` |
| Standard | [The form](#the-form). [How people sign in is decided in each project](#decided), with no default | `answered` |
| View | The table of access points; opening one shows its sequence | `answered` |
| Freshness | A role, an access point or the identity service changes. `architect` edits it; `verify` tries it with each role | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

One row per access point:

| Field | Filled | UI | API | MCP |
|---|---|---|---|---|
| How one identifies | Asked | Decided in the project | A key or a token | The person authorizes the agent |
| What one receives | Proposed | A session | Nothing: it goes in each request | A token for that server only, with what it may do |
| How long it lasts | Proposed | [30 days](#decided) | Set by the project | Set by the project |
| How it is taken away | Proposed | Signing out, or removing the person | Voiding the key | Removing the authorization |

Besides, for the UI: how access is recovered, and which user the system connects to the database as ([Data](data.md#two-barriers)). Of a token it is said what it holds, never its value.

## What is decided, and what is asked [#decided]

| Topic | Answer |
|---|---|
| How people sign in | **Decided from scratch in each project**, and recorded with its reason |
| How long a session lasts | 30 days |
| Before a [delicate action](permissions.md#delicate) | The person identifies again |
| A second factor | Nobody, unless the client asks for it. **The client is told it exists**, naming who grants permissions, moves money or sees everything |
| A device several people share | Agreed with the client: a user each with a quick change, or one for the place. With one, they are told that who did what is not known |

## What is checked [#checks]

| Found | By |
|---|---|
| A role with no way in through an access point it uses | `verify`, reading |
| A delicate action that does not ask to identify again | A test, written by `build` |
| A sign-in with no decision recorded, or a client never told of the second factor | `architect`, before it closes |

## The view [#the-view]

**The table**, one row per access point. Opening one shows [its sequence](../definition-map.md#when-a-diagram-is-drawn), drawn once for every request that enters that way.
