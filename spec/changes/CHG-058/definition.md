---
title: "CHG-058 · The phone: definition"
description: The request — gestures, their motion and the phone's ergonomics as rules, measured with a finger by the sweep, at the level of a professional native app
owner: Kevin
version: "0.1"
updated: "2026-12-03"
status: draft
prds: [modules/design/prd.md]
---

# CHG-058 · The phone

**Scope:** how a screen behaves on a phone: gestures, their motion, the thumb, the phone's frame,
and how the sweep measures them with a finger. **Track:** `full`. Chained on CHG-057.

## What was asked

Ignacio, 2026-12-03: that OpenPEDD take the phone into account (gestures, motion, ergonomics), at
the level of a professional native app, with a catalog of allowed and forbidden gestures, Undo
instead of confirmation, and a check that runs the gestures with real touch.

## Items

| Item | State | Client's words |
|---|---|---|
| Gestures, their thresholds and motion, targets, the bottom bar, haptics, the phone's frame and testing touch, surveyed ([`MKT-35`](../../foundations/market/touch-and-mobile.md)) | done | "analizá alternativas" |
| A gesture repeats a visible control, follows the finger, commits or springs back, undoes; the catalog ([`RULE-42`](../../foundations/rules/gestures.md#rule-42) to [`RULE-45`](../../foundations/rules/gestures.md#rule-45)) | done | "cada gesto repite un control visible" |
| The thumb, targets, the bottom bar, sheets; the safe areas, heights, the keyboard, the installed app ([`RULE-46`](../../foundations/rules/mobile.md#rule-46), [`RULE-47`](../../foundations/rules/mobile.md#rule-47)) | done | "ergonomía" |
| A deferred write for what the server cannot revert; the sheet's duration; a gesture's motion; a write still sending ([`RULE-34`](../../foundations/rules/interface.md#rule-34), [`RULE-35`](../../foundations/rules/interface.md#rule-35), [`RULE-37`](../../foundations/rules/interaction.md#rule-37)) | done | "Undo en vez de confirmar" |
| The sweep with a finger: touch steps, each gesture's five cases with motion and reduced, the phone's width per theme ([`ARCH-31`](../../foundations/architecture/touch-checks.md)) | done | "verificación" |
| Whether offline writes queue on the device or are retried by hand (`Q-26`) | open | — |
| Whether a product is an installable app by default (`Q-27`) | open | — |

## Summary

A gesture is a shortcut to a visible control: it follows the finger, commits past half the width,
a quarter of a sheet or a fling, springs back otherwise, and is undone instead of confirmed. A phone
screen puts its action under the thumb, its targets at 44 px, and fits the frame. The sweep runs
each gesture with real touch, with motion and reduced.
