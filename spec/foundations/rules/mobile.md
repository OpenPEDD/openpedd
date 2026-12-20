---
title: Mobile rules
description: How a phone screen puts what is done under the thumb, and fits the phone's frame - safe areas, heights, the keyboard, the installed app
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# Mobile rules

They apply to every screen at a phone's width or with a finger as its pointer, where the
[interface rules](interface.md) do. Surveyed in [`MKT-35`](../market/touch-and-mobile.md); measured in a
phone context by the sweep ([`ARCH-31`](../architecture/touch-checks.md)).

## RULE-46 · What is done sits under the thumb, and every target fits a finger [#rule-46]

| Rule | Value |
|---|---|
| The screen's primary action sits at the bottom, in reach of one thumb; what is only read goes up | Most phones are used with one thumb (Hoober) |
| Where the pointer is a finger (`any-pointer: coarse`), every target is big enough for one | 44 × 44 px at least; 48 at the screen's edges and corners, where touch is least accurate. WCAG's 24 px is the floor with a mouse |
| A row that opens something is a target as a whole | Not only its title |
| The main navigation on a phone is a bar at the bottom, an icon and a label per destination, the current one marked | 3 to 5 destinations; with more, the last is **More**, which opens a drawer with the rest |
| A side panel or a dialog is a drawer ([`RULE-51`](navigation.md#rule-51)): from the bottom on a phone, from the side on a tablet or a desktop; one piece, two placements | The `Brand System`'s tablet breakpoint |
| A drawer has a handle; a tap on it changes its height, and it closes by its Close and by swiping down ([`RULE-45`](gestures.md#rule-45)) | The handle's target 48 px |

## RULE-47 · The screen fits the phone's frame [#rule-47]

| Rule | Value |
|---|---|
| Edge to edge, and nothing under the notch, the rounded corners or the home bar | `viewport-fit=cover`; bars and drawers padded by `env(safe-area-inset-*)` |
| A screen's height follows the browser's bars | `svh` for a screen, `dvh` for what tracks the bars; never `vh` alone |
| Each field brings the keyboard it needs, says what Enter does, and lets the phone fill it | `type` or `inputmode`, `enterkeyhint`, `autocomplete` |
| The focused field is never under the keyboard or a fixed bar | It scrolls into view above both ([`RULE-40`](interaction.md#rule-40)) |
| Zoom stays on | Never `maximum-scale` nor `user-scalable=no` |
| Installed (`display-mode: standalone`), the app gives what the browser gave | Its own back where a screen has a parent; its own refresh on lists that change ([`RULE-45`](gestures.md#rule-45)) |
| It can be installed: every product ships a web app manifest, and a service worker only when it works offline | `manifest.webmanifest` with its icons ([`DEC-63`](../../decisions/DEC-63-technical-defaults.md)) |
| With a weak signal or none, the screen says so, keeps what was typed, shows each write still sending, and lets a person retry the one that failed; it is not queued | The `offline` state ([`RULE-32`](interface.md#rule-32)), [`RULE-37`](interaction.md#rule-37) |
