---
title: "DEC-75 · The derivations are data, and what a development leaves to review is computed"
description: The 25 derivations in one place, the kinds of development, how a change propagates, and what stops it
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-75 · The derivations are data, and what a development leaves to review is computed

**Date:** 2026-12-22 · Amends [`DEC-49`](DEC-49-lean-records.md): what a change reaches is computed again, now with no stored graph · Completes [`ARCH-24`](../foundations/architecture/definition-map.md) · Changes [`ENT-06`](../foundations/domain/change.md) · Read by [`ARCH-34`](../foundations/architecture/derivations.md) and [`ARCH-35`](../foundations/architecture/development.md)

| Decided | Why |
|---|---|
| **The 25 derivations live in the reader, once** (`ARCH-34`) | The order, what is left to review and the next step were three copies |
| **What is left to review is computed from the branch** (`ARCH-35`), by element | A list kept by hand is forgotten; by item, every change would review everything |
| **It uses it when it cites it, links it or names it, and its item is derived from the other's** | A citation alone is a reference: following every one reaches the whole spec |
| **`pedd affected` fails; `pedd check` warns** | `build` must not start with one left; the check waits for a real project that ran it |
| **No impact is written with its reason, in the definition** | The person who merges reads why nothing follows |
| **The kind is read from the first item that changed**, and does not replace the track | Choosing it first is guessing; the track still says which stages run |
| **A project is defined in three deliveries**: summary, mockup, full definition | Each unlocks something. The stages of [`DEC-31`](DEC-31-client-stages.md) stay until one project has used these |
| **Two branches that cross are warned, not stopped** | Often both are right, and a person says in which order |

**Discarded:** following references as well as sources, which turns every mention into a review;
writing each element's state in its page, which ages; a percentage of progress, which says nothing of what is missing.
