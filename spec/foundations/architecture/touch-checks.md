---
title: Measuring touch
description: ARCH-27 · How the sweep measures a screen with a finger - a phone context, real touch events, each gesture's five cases with motion and under reduced motion, and what only a device shows
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# ARCH-27 · Measuring touch

The [sweep](screen-checks.md#the-sweep) measures what the [gesture rules](../rules/gestures.md) and
the [mobile rules](../rules/mobile.md) require, in a phone context. Surveyed in
[`MKT-35`](../market/touch-and-mobile.md).

## The phone context

| Part | Value | Why |
|---|---|---|
| The browser | Chromium with `hasTouch` and `isMobile`, 390 × 844 (the plan's `touchWidth` changes the width) | `(pointer: coarse)` matches, the page lays out as on a phone |
| The touches | `Input.dispatchTouchEvent` over CDP: a start, a move every 16 ms, an end | Playwright's `touchscreen` only taps; a swipe needs the moves between |
| Motion | Each touch action runs twice: with motion, and with `prefers-reduced-motion: reduce` | The other passes always run reduced; gestures must work in both ([`RULE-42`](../rules/gestures.md#rule-42)) |

## The plan

A touch action is an action of the plan with a touch step, or `"touch": true`; it runs at the touch
width only. With `"touch": true` on the plan, or any touch action, every screen is also loaded in
the phone context in each theme.

| Step | Does |
|---|---|
| `tap` | A finger's tap |
| `swipe { on, to, by, ms }` | A finger from inside the element toward `to`, over a share of its size (`by` ≤ 1) or pixels, in `ms`: 300 by default, 60 is a fling |
| `pull { on, by }` | A swipe down from the element's top |
| `longpress { on, ms }` | A finger held |
| `drag` | The same movement with the mouse |

| Expect | Passes when |
|---|---|
| `{ "scrolled": "page" \| selector }` | It scrolled since the action began |
| `{ "still": "page" \| selector }` | It did not |

## What each gesture proves

Each gesture of the [catalog](../rules/gestures.md#rule-45) on a screen has these actions in the plan:

| Case | Steps | Expect |
|---|---|---|
| It completes | A `swipe` past the threshold, and one fling (`ms` 60) under it | The action's result |
| It springs back | A slow `swipe` under the threshold | Nothing changed, nothing announced |
| Vertical is the scroll | A `swipe` up on it | `scrolled`, and nothing changed |
| Undo cancels | The `swipe`, then `tap` on Undo | As before the swipe ([`RULE-44`](../rules/gestures.md#rule-44)) |
| The other way works | A `drag` with the mouse; then the visible control, by click and by keyboard | The drag changed nothing; the control did the action |

## The load

In the phone context, each screen in each theme: no horizontal scroll, every target 44 px or more
([`RULE-46`](../rules/mobile.md#rule-46)), and axe at 0. The checklist's **Touch** column holds the three
per theme.

## What only a device shows

Each is checked by hand on a phone, in Safari on iOS and Chrome on Android, or reported *not run*
([`RULE-22`](../rules/cycle.md#rule-22)): Chromium emulates neither WebKit's touch nor the system around
the page.

| Not measured by the sweep | Why |
|---|---|
| The keyboard over the focused field, `inputmode` and `enterkeyhint` shown | No virtual keyboard in an emulated browser |
| The safe areas | `env(safe-area-inset-*)` is 0 outside a device |
| The vibration | No motor |
| The installed app (`display-mode: standalone`) and the system's back gesture | No home screen, no system gesture |
| The gesture's feel: follows the finger, no lag | Measured as a result, not as a frame rate |
