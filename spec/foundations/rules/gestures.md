---
title: Gesture rules
description: How a gesture repeats a visible control, follows the finger, commits or springs back, undoes, and which gestures a product may use
owner: Kevin
version: "1.1"
updated: "2026-12-03"
---

# Gesture rules

They apply where the [interface rules](interface.md) do: `design` draws them, `build` wires them,
`verify` reviews them. Surveyed in [`MKT-35`](../market/touch-and-mobile.md); each gesture is measured
with a finger by the sweep ([`ARCH-27`](../architecture/touch-checks.md)).

## RULE-42 · A gesture is a shortcut to a control that is on screen [#rule-42]

| Rule | Why |
|---|---|
| Every gesture does what a visible control does: a button in the row, its menu, the drawer's Close | A gesture cannot be seen, and some people cannot make it (WCAG 2.5.1, 2.5.7) |
| Only a finger or a pen drags; the mouse and the keyboard use the control | A drag with a mouse selects text and moves things by accident |
| With reduced motion the gesture still works: it follows the finger, and the release lands without sliding | Moving under the finger is the person's own movement; what the screen adds is what reduced motion removes |

## RULE-43 · It follows the finger, commits past its threshold, and otherwise springs back [#rule-43]

| Moment | What happens | Value |
|---|---|---|
| Touching | Nothing moves until the finger travels the slop; then the larger of the two axes decides, for the whole gesture | 8 px (Android's touch slop) |
| The other axis | Belongs to the scroll: a row that swipes sideways leaves vertical moves to the page (`touch-action: pan-y`) | — |
| Moving | Follows the finger 1:1, with no transition; past the end it resists | — |
| Releasing past the threshold, or on a fling | Completes from where the finger left it, with `motion.ease.out` | A row or a page sideways: half its width. A drawer down: a quarter of its height. A fling: 0.4 px/ms over 48 px |
| Releasing short | Springs back, with the same curve, and nothing happens | — |
| After it moved | The release is never a tap: no click, no link followed | — |

## RULE-44 · One direction, one action, undone instead of confirmed [#rule-44]

| Rule | Value |
|---|---|
| One direction of a thing does one action, the same on every screen | Leading and trailing never swap meaning |
| A gesture acts alone only when there is nothing to choose; otherwise it opens the same drawer or menu the control opens | Archive acts; Move opens where to |
| It acts at once and offers **Undo** in the message it leaves; a write the server cannot revert waits until the message leaves ([`RULE-34`](interface.md#rule-34)) | The message stays 5 s at least (Gmail's default) |
| A commit may vibrate, where the browser can; never the only signal | 10 ms, after a gesture; nothing on iOS, which has no vibration for the web |

## RULE-45 · Only these gestures [#rule-45]

| Allowed | When | Its visible control |
|---|---|---|
| Swipe a row | For the row's main action (archive, done, delete with Undo) | A button in the row, or its menu |
| Swipe a drawer down | To close it, only while its content is scrolled to the top | Close, and its handle |
| Swipe sideways between peers | Tabs or filters of one list, images of one gallery | The tabs, the arrows |
| Pull down | To refresh a list that changes through the day, only in the installed app: the browser refreshes on its own | A Refresh button |
| Hold | `+` or `−` repeats: the first after 400 ms, then every 100 ms | A single tap steps once |

| Never | Why |
|---|---|
| A gesture with no visible control, or one a person must guess | [`RULE-42`](#rule-42) |
| Two or more fingers, other than the browser's own zoom | WCAG 2.5.1; one hand holds the phone |
| A gesture that starts at the screen's edge | It belongs to the system: back, home, the switcher |
| Delete by swipe without Undo | [`RULE-44`](#rule-44) |
| Zoom disabled (`maximum-scale`, `user-scalable=no`) | WCAG 1.4.4 |
