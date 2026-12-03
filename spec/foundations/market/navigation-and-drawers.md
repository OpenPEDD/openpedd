---
title: Drawers, their address and navigation motion
description: MKT-37 · How Apple, NN/g, Atlassian, Polaris, Material, Base UI, Vaul, shadcn, Radix, Next.js, React Router, React, MDN, Chrome and 37signals decide a drawer or a page, keep an overlay's address, guard unsaved work and move between screens. Surveyed 2026-12-03
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# MKT-37 · Drawers, their address and navigation motion

Surveyed on 2026-12-03, from each source's own page or source code; Radix, Next.js, React and MDN from
their docs' sources on GitHub. The m3.material.io pages and Apple's push transition were not read.

## A drawer or a page

| Source | What it says |
|---|---|
| [Apple, Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) · [Modality](https://developer.apple.com/design/human-interface-guidelines/modality) | "A scoped task that's closely related to their current context"; for "complex or prolonged" flows, something else. One sheet at a time; a nonmodal view for what affects the parent |
| [NN/g, modal and nonmodal](https://www.nngroup.com/articles/modal-nonmodal-dialog/) · [bottom sheets](https://www.nngroup.com/articles/bottom-sheet/) | Multiple steps "probably justify a full page". Sheets for short interactions, with a Close; do not stack them; Back dismisses them |
| [Atlassian, drawer](https://atlassian.design/components/drawer/usage) · [modal](https://atlassian.design/components/modal-dialog/usage) | A drawer for "a secondary task, while keeping them on the same page"; bigger tasks a page or a non-modal dialog; no dialog opening another |
| Polaris, sheet and modal (deprecated) | From the bottom on a small screen, from the right on a large one; no complex forms; keep its state |
| [Material, side sheets](https://github.com/material-components/material-components-android/blob/master/docs/components/SideSheet.md) | A standard one lives beside the main region, both usable; a modal one has a scrim and closes on a touch outside |

## How libraries build it

| Source | Values |
|---|---|
| [Base UI, Drawer](https://base-ui.com/react/components/drawer) | Extends Dialog with swipes, snap points and the indent: `Drawer.Provider`, `Drawer.Indent`, `Drawer.IndentBackground`. Demo: the screen to 98 % and down 0.5 rem, backdrop 0.2 light, 0.7 dark; nested drawers 5 % smaller per level. No blur |
| [Vaul](https://github.com/emilkowalski/vaul) | Unmaintained. `shouldScaleBackground`: 93.3 % at 390 px, 14 px down, 8 px radius, black behind. Closes past 25 % of its height. A nested drawer moves its parent 16 px |
| shadcn, Sheet and Drawer | Sheet 384 px on the right, open 500 ms, close 300; backdrop black at 50 %, no blur. Drawer on Vaul, without the scale |
| Radix, Dialog | Escape and a touch outside close, each preventable; a non-modal mode |
| Atlassian · Polaris · Material | Panel widths: 360, **480**, 600 px · 380 px · 256 dp docked |

## An overlay's address

| Source | What it says |
|---|---|
| Next.js, intercepting and parallel routes | A modal with its address: shareable, kept on reload, closed by Back, reopened by Forward; closed with `router.back()`. By path, not by parameter |
| React Router 6, the modal example | The screen behind in the history's state; closes with `navigate(-1)` |
| [Android, predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture) | On by default; a modal sheet answers it |

**Gap**: no source keeps a drawer in a parameter, nor says what closing does when it was opened from a
link: going back then leaves the product. RULE-52 goes back only for what this visit opened.

## Unsaved work

| Source | What it says |
|---|---|
| Apple, Modality and Sheets | "Regardless of whether people use a dismiss gesture or a button", content that would be lost is explained, with a way to save |
| Polaris, modal and save bar | The title *Discard unsaved changes?*; the bar shows while a form has changes |

## Navigation motion

| Source | Values |
|---|---|
| [Material, motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) | Forward and back on a shared X axis, 30 dp, 300 ms; bottom navigation destinations fade through, with a variant that slides up; a dialog's fade in 150 ms |
| Next.js, view transitions · React `ViewTransition` | Types `nav-forward` and `nav-back`, 60 px, 400 ms; tabs crossfade; untyped transitions do not move. The browser's Back, its gesture and `router.back()` do not animate: `popstate` is skipped, short of the Navigation API |
| MDN · [Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/same-document) | `startViewTransition({ types })` and `:active-view-transition-type()`; reduced motion is not no motion |
| [NN/g, duration](https://www.nngroup.com/articles/animation-duration/) · purpose | 100 to 500 ms, a modal 200 to 300; entering longer than leaving. Motion shows the direction within a hierarchy |
| [37signals, yellow fade](https://signalvnoise.com/archives/000558.php) | A changed area highlighted, fading "in a second or two" |

## What OpenPEDD takes

| Decision | From | Ours |
|---|---|---|
| A drawer for a short task, a page for long work | Apple, NN/g, Atlassian, Polaris | The table of RULE-51 |
| Stacked drawers | Apple, NN/g, Atlassian and Polaris advise against; Base UI and Vaul nest | At most two, the second inside the first: creating what a field needs, without leaving the form |
| The screen behind | Vaul 93.3 %, Base UI 98 %; none blurs | 92 %, dimmed, unblurred |
| The desktop panel | Atlassian's medium | 480 px, at most the viewport |
| The address | Next.js by path | A parameter over its screen, so the screen behind stays a route |
| Motion | Material's 30 dp and 300 ms; Next.js tabs crossfade | 2 rem, 300 ms; a destination fades rising 8 px in 200 ms; the direction from the click or `popstate`, so the browser's Back moves too |
