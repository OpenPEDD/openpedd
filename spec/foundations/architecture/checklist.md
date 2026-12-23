---
title: The definition checklist
description: ARCH-37 · What a product or a development has to define, when each item is settled, how the next step is computed, and when Architecture opens
owner: Kevin
version: "1.0"
updated: "2026-12-23"
---

# ARCH-37 · The definition checklist

What is left to define, and what comes next, at any moment ([`DEC-79`](../../decisions/DEC-79-definition-checklist.md)). Its items are
those of [the map of a definition](definition-map.md#the-items), and nothing else is added to it.

| | A product | A development |
|---|---|---|
| **Lists** | The 19 items and 2 records | All of them when it defines an area or a module from nothing; otherwise, those it touches |
| **Is created by** | `pedd init`, which ends with it | `pedd status DEV-nnn --write` |
| **Lives in** | Nowhere: it is read from the spec | The items table of [its `definition.md`](definition.md#the-file) |
| **Is read with** | `pedd status` | `pedd status DEV-nnn` |

## When an item is settled [#settled]

| State | Means | Settles it when it says |
|---|---|---|
| `answered` | A person said it, or confirmed it | What |
| `assumed` | The usual option, which the summary lists to be vetoed | What |
| `deferred` | Left for later on purpose | Who decides it |
| `not applicable` | This development does not touch it | Why |
| `missing`, or any other | Nobody answered | — |

**A state with nothing written beside it is still open.** An item may take several rows, `Permissions: invoices`: one open
leaves it open. A row that names no item is a detail; while `missing`, it is shown apart.

## The next step [#next-step]

The first [derivation](derivations.md) whose item is open, in their order, those of *Architecture* last. In a development the `PRD` is
part of Product and comes before them; in a new product, each module's `PRD` is written after the
architecture they all share.

**After an item closes, the agent runs `pedd status DEV-nnn` and says it in the person's words**: what is settled, what is missing
and what comes next. *"11 of 19. Missing: the permissions and the screens. Next, who may do what."*

## When Architecture opens [#architecture]

Once every item of Business, Domain and Product on the list is settled.

| Before | After |
|---|---|
| Nothing of how it is built is proposed. A restriction the person already has (a provider, a budget, a law) is noted under its item | `architect` [researches and recommends](../../modules/architect/prd.md#research), knowing all of it |
| What was answered anyway is named by `pedd status` | It is looked at again, against the needs |
