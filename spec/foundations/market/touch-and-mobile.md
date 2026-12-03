---
title: Touch, gestures and the phone
description: MKT-35 · How Apple, Material and Android, WCAG, Vaul, use-gesture, Hammer, Motion, Ionic, Hoober, NN/g, MDN, WebKit and Playwright handle gestures, their thresholds and motion, targets, the bottom bar, haptics, the phone's frame and testing touch. Surveyed 2026-12-03
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# MKT-35 · Touch, gestures and the phone

Surveyed on 2026-12-03, from each source's own page; library values from their source on `main`.
Material 3's site renders only with JavaScript: its values come from Google's code (Compose, MDC).
Velocities in px/ms (0.4 px/ms = 400 px/s).

## Gestures

| Source | What it says |
|---|---|
| [Apple HIG, gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) | Custom gestures only when necessary, never the only way to an important action; shortcuts supplement standard gestures; never conflict with the system's |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | 2.5.1: a path or multi-finger gesture also works with one pointer, no path. 2.5.2: act on release, abortable. 2.5.7: a drag also works without dragging. 2.3.3: motion from interaction can be turned off |
| [Android `ViewConfiguration`](https://cs.android.com/android/platform/superproject/+/main:frameworks/base/core/java/android/view/ViewConfiguration.java) | Touch slop 8 dp; long press 400 ms; key repeat every 50 ms after it |
| [use-gesture](https://github.com/pmndrs/use-gesture/blob/main/packages/core/src/config/dragConfigResolver.ts) | The axis is the larger of the two once past its threshold. A swipe: 0.5 px/ms and 50 px within 250 ms |
| [Hammer](https://github.com/hammerjs/hammer.js/tree/master/src/recognizers) · [react-swipeable](https://github.com/FormidableLabs/react-swipeable/blob/main/src/index.ts) · [Motion](https://github.com/motiondivision/motion) | Start at 10 px (Motion: 3, axis locked at 10); a swipe at 0.3 px/ms. Motion releases into inertia from the finger's velocity |
| [Vaul](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts) (shadcn's `Drawer`) | Closes past 25 % of its height or at 0.4 px/ms; 500 ms, `cubic-bezier(0.32, 0.72, 0, 1)`; drags only when its content is scrolled to the top |
| [Ionic item-sliding](https://github.com/ionic-team/ionic-framework/blob/main/core/src/components/item-sliding/item-sliding.tsx) · [swipe back](https://github.com/ionic-team/ionic-framework/blob/main/core/src/utils/gesture/swipe-back.ts) | A row snaps open past half its actions, or at 0.3 px/ms. Back: from the first 50 px of the edge, past half the width or at 0.2 px/ms |
| [MDC bottom sheet](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md) | Hides past half its peek, or at 500 px/s; its handle is 48 dp, a tap cycles it |
| [Apple `swipeActions`](https://developer.apple.com/documentation/swiftui/view/swipeactions(edge:allowsfullswipe:content:)) | A full swipe performs the first action |
| [NN/g, confirmation](https://www.nngroup.com/articles/confirmation-dialog/) · [Gmail](https://support.google.com/mail/answer/2819488) | Undo over confirmation; Gmail's Undo Send lasts 5 s by default, up to 30. Google does not say the message is held: only 2015 press does |

**Disagreement**: the commit point is 25 % (Vaul, a sheet), 40 % (nowhere) or 50 % (Ionic, MDC, a row or a page); the fling, 0.2 to 0.5 px/ms.

## Motion

| Source | What it says |
|---|---|
| [Compose `MotionTokens`](https://cs.android.com/androidx/platform/frameworks/support/+/androidx-main:compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt) · [MDC motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) | 50 to 1000 ms in steps; longer as the area grows. Standard `(0.2, 0, 0, 1)`; exit `(0.3, 0, 1, 1)`; a sheet's spring damping 0.9, stiffness 700 |
| [NN/g, animation duration](https://www.nngroup.com/articles/animation-duration/) | About 100 ms for a toggle, 200 to 300 for a modal, 400 at most for a large move; 500 feels slow; exit shorter |

**Disagreement**: Vaul's sheet takes 500 ms both ways; NN/g and Material say 300 to 400, exit shorter.

## Targets, reach and the bar

| Source | What it says |
|---|---|
| [Apple HIG, accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [Android](https://developer.android.com/guide/topics/ui/accessibility/apps) · WCAG 2.5.5 | 44 × 44 pt; 48 × 48 dp; 44 CSS px (AAA). WCAG 2.5.8's 24 px is the AA floor |
| [Hoober 2017](https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php) | 75 % touch with one thumb; accuracy about 7 mm at the center, 12 mm at the corners; key actions in the middle, tabs at the edges |
| [Material bottom navigation](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md) · [Apple, tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [NN/g](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/) | Three to five destinations; Apple: avoid the overflow *More* tab. Visible navigation used in 89 % of tasks, hidden in 44 to 56 % |

## Haptics

| Source | What it says |
|---|---|
| [MDN, Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API) | Chrome on Android only, after a user gesture; Safari never; Firefox removed it |
| [Android haptics](https://developer.android.com/develop/ui/views/haptics/haptics-principles) | A click lasts 10 to 20 ms; a one-shot vibration rings longer: rather none than buzzy |
| [Safari 18](https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes) | `<input type=checkbox switch>` vibrates on iOS; using a hidden one for other actions is a trick a third party says iOS 26.5 closed, unconfirmed by Apple |

## The phone's frame

| Source | What it says |
|---|---|
| [WebKit, iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) | `viewport-fit=cover` and `env(safe-area-inset-*)` |
| [web.dev, viewport units](https://web.dev/blog/viewport-units) | `svh`, `lvh`, `dvh` Baseline since 2022; `100vh` bleeds under the browser's bars |
| [Chrome, viewport resize](https://developer.chrome.com/blog/viewport-resize-behavior) | The keyboard resizes the visual viewport only, as on iOS; `interactive-widget` changes it (Safari only in beta) |
| MDN `inputmode`, `enterkeyhint`, `autocomplete` | Baseline everywhere |
| [Manifest](https://www.w3.org/TR/appmanifest/) | `standalone` drops the browser's address bar, back and reload |
| [Chrome, overscroll](https://developer.chrome.com/blog/overscroll-behavior) · [WebKit 275947](https://bugs.webkit.org/show_bug.cgi?id=275947) | `overscroll-behavior-y: contain` stops Chrome's pull to refresh; Safari's ignores it, and an installed app on iOS has none |

## Testing touch

| Source | What it says |
|---|---|
| [Playwright touch](https://playwright.dev/docs/touch-events) | `touchscreen` only taps; swipes by dispatched events, untrusted; `hasTouch`, `isMobile`, `reducedMotion` per context |
| [CDP `Input.dispatchTouchEvent`](https://chromedevtools.github.io/devtools-protocol/tot/Input/#method-dispatchTouchEvent) | Real touch start, move and end, in Chromium only |
