---
title: Permissions
description: An item of Product · who may do what, on which rows
owner: Kevin
version: "1.5"
updated: "2026-12-22"
---

# Permissions

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Who may do what, on which rows |
| **Its elements** | Each action, with a scope per role: `yes`, `own unit`, `own` or `no` ([`ENT-02`](../../domain/foundation.md#owners-and-roles)). The only place who may do what is written: a PRD names its actions, a transition what fires it ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) |
| **Needs first** | [Roles](roles.md), [Processes](processes.md), [Modules](modules.md), [Use Cases](use-cases.md), [Screens and Navigation](screens-and-navigation.md) |
| **Opens** | From who does each use case, over the modules and the screens |
| **Done when** | Every action of every screen has a scope for every role |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Who may do what, and on what. Decided by: the client | `answered` |
| Source | [Roles](roles.md), [Processes](processes.md), [Modules](modules.md), [Use Cases](use-cases.md), [Screens and Navigation](screens-and-navigation.md), and the client | `answered` |
| Transformation | Each thing a use case does, and each screen shows, becomes an action: a verb on a thing (`order.invoice`). *See* and *change* are two. Each role gets a scope in each; what nobody said is `no` | `answered` |
| Standard | [The form](#the-form). It holds the same through every access point, and it is checked in the back end each time: hiding a button is not enough. The client confirms [one role at a time](#confirming) | `answered` |
| View | [The matrix by module, and what one role can do](#the-view) | `answered` |
| Freshness | A use case, a screen or a role changes. `specify` edits it; `verify` proves it with the tests that come from the matrix | `answered` |

Decided by Kevin ([`DEC-68`](../../../decisions/DEC-68-domain-and-architecture-items.md)).

## The form [#the-form]

**Asked** of a person · **proposed** by the agent and confirmed · **read** from the code or a document · **computed**, never written.

The matrix of `Roles & Permissions` ([`ENT-02`](../../domain/foundation.md#owners-and-roles)): one row per action, one column per role. It is the only place where who may do what is written. Per action:

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| Scope per role | Asked | Can they do it on everything, on their branch's, or only on theirs? | The matrix |
| What each scope means here | Proposed | — *own: the entries they made* | The screen says it, never *own* alone |
| `Acts on` | Proposed | — | [Data](data.md): whose those rows are |
| What it hides | Asked | Is there something here they should not see? | A cost, a salary |
| Delicate | Proposed | — [Below](#delicate) | Identifying again; its own review |

What the system does by itself has no role: it says which identity it runs as and what it may touch.

## Delicate actions [#delicate]

An action is delicate when it **deletes, moves money, shows costs or grants permissions**. The client may add others.

## Granting roles [#granting]

Granting and taking away a role is one more action of the matrix.

| Rule | Why |
|---|---|
| Nobody grants a role with more power than their own | It would be a way to give it to oneself |
| Nobody changes their own role | The same |
| At least one person with full access always remains | Nobody could grant it again |

## Confirming [#confirming]

The client reads **one role at a time**, in sentences: *The supervisor can… Cannot…* Then, apart, **the list of delicate actions** with who may do each. A whole matrix is approved without reading.

## What is checked [#checks]

| Found | By |
|---|---|
| A cell that is no scope, or a scope on rows nobody owns | `pedd check`, today: `unknown-cell` · `unscoped` |
| A scope that holds in one of the tables it acts on and not in another | `pedd check`, `unscoped`: every table that is not `shared` ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)) |
| An action with no test for a role that may and one that may not; on `own` or `own unit`, also on somebody else's row | `build` writes them from the matrix; `verify` reads them. `complete` lists the actions no test names, once one does |
| An action the code does not check, or one it checks and nobody wrote | `pedd compare` ([`ARCH-36`](../comparison.md#items)) |

## The view [#the-view]

**The matrix**, grouped by module. **One role**, what it can and cannot do, which is what the client confirms.
