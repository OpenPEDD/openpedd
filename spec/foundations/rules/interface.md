---
title: Interface rules
description: What every stage that designs, builds or reviews a screen follows
owner: Kevin
version: "1.4"
updated: "2026-12-03"
---

These rules apply to every stage that touches a screen: `design` draws it, `build` wires it, `verify`
reviews it, and `/design-audit` measures one that exists ([`DEC-37`](../../decisions/DEC-37-interface-quality.md)).

## RULE-32 · Every screen is designed, built and checked in each state it can reach [#rule-32]

A screen is done only in every state below that it can reach. A state it cannot reach is written
`n/a` in its inventory, with the reason; one it can reach and nobody designed is a gap.

| State | Reached when |
|---|---|
| `initial` | Nothing was asked or done yet: a search before typing, a form untouched |
| `loading` | The first read is in flight: drawn as the skeleton of the final layout, at its size ([`RULE-48`](stability.md#rule-48)) |
| `empty` | The read returned nothing: on first use, or with no results for a query or filter. Two different states |
| `partial` | Part of it arrived: a field missing, one of several reads failed, more pages to load |
| `populated` | With data: one item, a typical count, and the most the `Test Data` holds |
| `error` | A read or a write failed |
| `success` | A write landed |
| `busy` | A write is in flight |
| `disabled` | An action is not available now, for a reason the screen states |
| `no-permission` | The role cannot see or do it ([`Roles & Permissions`](../domain/foundation.md)) |
| `no-quota` | The plan's limit is reached |
| `offline` | The connection dropped, where the screen writes or streams |

Each interactive control has its own states: `default`, `hover`, `focus-visible`, `active`,
`selected`, `disabled`, `invalid`, `read-only`, `busy`. A part of the screen that loads, saves or
fails on its own (a button writing, a value edited in place, a card) has its states **inline**, in its
own place and keeping its space, and the rest of the screen stays usable. **The ideal state works
almost by itself; empty, partial, error and no permission are where screens fail, because nobody
looked at them.**

## RULE-33 · A screen is made of the product's system; what is outside it says why [#rule-33]

**Before a screen, a view or a state is drawn or coded, in whatever stage creates it, it is written as
the catalog's pieces it is made of**, read from the catalog itself (its MCP, or the code when no MCP
serves it, [`ARCH-25`](../architecture/screen-checks.md#the-tools)). A screen uses the `Brand
System`'s tokens, its catalog's pieces and its patterns. A value outside the
tokens, a piece outside the catalog, or a second pattern for something the product already does,
enters only as a `proposal` delta to the `Brand System` that says why none of its own fits: in
`design`, before it is used. Found later, in `build`, `verify` or an audit, it is a finding
([`ARCH-14`](../architecture/review-lenses.md#interface-findings)). **An arbitrary value is the first
copy of a second system: each of the 21 class sets Reclee found written by hand across files started
as one** ([`MKT-06`](../market/component-catalogs.md)).

## RULE-34 · A write answers at once, and a failed one goes back and says so [#rule-34]

What the person did shows on screen before the server answers, when the result can be predicted.
Otherwise the control shows it is working, in its own place. Each write's case comes from the
`Quality Standards` write contract; this is its default ([`MKT-31`](../market/writes-and-motion.md)).

| The write | The screen |
|---|---|
| Its result is known from what was sent, and it usually succeeds: a toggle, a rename, a reorder, a status, a like | **Optimistic**: the new value at once; the previous one kept until the server confirms |
| A payment, an email or anything sent outside; a record whose ID or values the server makes; a URL that changes | **Waits**: the control is `busy` at once, keeping its size; past 1 s, the region says so; past 10 s, progress and a way to stop |
| It fails | Back to what the server holds, **what the person typed kept**, and the error next to the action, with Retry. A critical error never dismisses itself |
| Several in flight on the same data | Reads in flight are cancelled before writing; the screen reads again when the last one settles |
| A retry | Carries the same idempotency key, so it never happens twice |
| Routine, and it can go back (archive, remove from a list, move) | Done at once, with **Undo** in the message it leaves |
| Routine, and the server cannot take it back (a message, a removal for good offered with Undo) | **Deferred**: shown done at once, sent when the message leaves; Undo cancels it before; leaving the screen or the page sends what is pending |
| Serious and it cannot go back (delete for good, pay, send) | A confirmation that names the action and its object, its button the verb ([`copy`](../../../skills/design/references/copy.md)) |

**Where OpenPEDD departs**: a failed value reverts, but what was typed is never lost.

## RULE-35 · Motion shows what changed or where it went, from tokens, briefly [#rule-35]

| Rule | Value |
|---|---|
| It has a job: something entered, left, moved, or changed state. Otherwise it goes | Never the only carrier of information |
| Durations and easings come from the `Brand System`'s tokens | Feedback 100 ms · enter 200 · large surfaces 300 · a drawer 400, leaving in 300; **at most 500** |
| A gesture: the surface follows the finger with no transition; on release it completes or springs back with the enter easing ([`RULE-43`](gestures.md#rule-43)) | The surface's duration, from where the finger left it |
| Something rendered already open enters one frame after it mounts, so its transition runs | Otherwise it appears without moving |
| Enter with ease-out; leave with ease-in, shorter than the entrance | `cubic-bezier(0.2, 0, 0, 1)` · `cubic-bezier(0.3, 0, 1, 1)` |
| What repeats dozens of times a day, or comes from the keyboard, does not animate | A list's hover, a shortcut, typing |
| Only `transform` and `opacity` move; never `transition: all`, never a layout property | No width, height, top or margin |
| Interruptible: a state change is a transition, not a keyframe that must finish | A scale starts at 0.95, never 0 |
| `prefers-reduced-motion` turns movement into a fade or nothing | WCAG 2.3.3 |
| Nothing loops but what shows work in progress; anything that moves alone over 5 s can be paused | WCAG 2.2.2 |

[`scan-styles`](../../../skills/design/scripts/scan-styles.mjs) reports `transition: all`, a layout
property, a raw or long duration, and animations with no reduced-motion guard.

