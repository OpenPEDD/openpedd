---
title: "DEC-79 · Each development says what it has left to define, and its architecture opens last"
description: The checklist of a development's definition, its next step computed, and an architecture researched and recommended once the rest is settled
owner: Kevin
version: "1.0"
updated: "2026-12-23"
---

# DEC-79 · Each development says what it has left to define, and its architecture opens last

**Date:** 2026-12-23 · Completes [`DEC-75`](DEC-75-derivations-and-impact.md), whose next step was only the product's · Extends [`DEC-50`](DEC-50-architect-and-locked-tests.md) · Decided by Kevin

A development that defines a whole area goes through the same items as a product, and nobody could ask what it lacked. The
architecture was proposed while the product was still open, and had to be put aside.

| Decided | Why |
|---|---|
| **Every definition starts with its list of what to define** ([`ARCH-37`](../foundations/architecture/checklist.md)): `pedd init` shows the product's, `pedd status DEV-nnn --write` writes a development's | What is left is known from the first day |
| **After each item closes, the agent says what is settled, what is missing and the next step**, read from `pedd status DEV-nnn` | The person never asks where they are |
| **An item is settled by its answer in writing**, or by the reason it is deferred or not applicable | A file that exists is not a definition ([`MKT-46`](../foundations/market/architecture-research.md)) |
| **Architecture opens once Business, Domain and Product are settled** | A choice made before is made on guesses |
| **It starts by researching**: the needs come from the definition, the options from outside, and one recommendation from the numbers ([`architect`](../modules/architect/prd.md#research)) | The team chooses with the reasons in front, and the client is asked nothing technical |
| **What was answered early is not lost**: it stays, and is looked at again when Architecture opens | A person may know from the start that something is fixed |

| Option | Discarded, and why |
|---|---|
| The state of each item written in its own page | It ages, as `DEC-75` found |
| `pedd check` fails while something is missing | A definition in progress is not an error |
| A small change lists the 19 items too | It lists only those it touches |
| Research with no recommendation, as BMAD does | The person would have to compare it all alone |
