# Touch: gestures, the phone's frame, and how each is built

The rules are [gestures](../../../spec/foundations/rules/gestures.md) (RULE-42 to RULE-45) and
[mobile](../../../spec/foundations/rules/mobile.md) (RULE-46, RULE-47); their values live there. This is
how to build them, and how the sweep measures them ([ARCH-27](../../../spec/foundations/architecture/touch-checks.md)).

## A gesture, in code

**Use the catalog's piece first** (RULE-33): a sheet that closes by dragging is the catalog's drawer
(shadcn's `Drawer` is Vaul); a list row with actions, the catalog's row. Build one only when the catalog
has none, as a `proposal` delta.

| Part | How |
|---|---|
| Who drags | Pointer Events; `pointerdown` returns at once when `pointerType === 'mouse'` (RULE-42) |
| The axis | Nothing moves until the finger passes the axis distance; then the larger of `dx` and `dy` wins, for the whole gesture |
| The scroll stays the browser's | `touch-action: pan-y` on a row that swipes sideways, `pan-x` on one that swipes down; never `none` on anything that scrolls |
| Following the finger | `transform: translate…` from the pointer's delta, with `transition: none` while it moves; `setPointerCapture` so the finger can leave the element |
| Releasing | Commit past the share of the width, or on a fling (velocity from the last ~100 ms of moves, over the minimum distance); otherwise back. Either way, the transition comes back with the release duration and `motion.ease.out` (RULE-35) |
| A swipe is not a tap | A `click` after a gesture that moved past the axis distance is cancelled (`preventDefault` in the capture phase) |
| The visible control | The same function the gesture calls, on a button in the row or its menu, reachable by keyboard |
| Undo | The row hidden at once, the write deferred until the toast leaves; Undo cancels it; `pagehide` and the route change send what is pending (RULE-44, RULE-34) |
| Vibration | `navigator.vibrate?.(10)` on commit: it vibrates in Chrome on Android only, so nothing depends on it |
| Hold to repeat | `pointerdown` steps once, then repeats after the delay of RULE-45; `pointerup`, `pointercancel` and `pointerleave` stop it; `contextmenu` prevented on the button |
| Pull to refresh | Only under `@media (display-mode: standalone)`: a browser tab has its own. `overscroll-behavior-y: contain` on the scroller; starts only at `scrollTop === 0` |

## The phone's frame, in CSS and HTML

| Part | How |
|---|---|
| Edge to edge | `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`; the keyboard's default stays (it resizes the visual viewport only, as on iOS) |
| Safe areas | `padding-bottom: max(<the bar's padding>, env(safe-area-inset-bottom))` on a bottom bar and a sheet; the same with `top`, `left` and `right` where a bar touches them |
| Heights | `min-height: 100svh` for a screen; `100dvh` only for something that must follow the browser's bars; never `100vh` alone |
| The keyboard | `type`, `inputmode`, `enterkeyhint` and `autocomplete` on every field (tables below); on `focus` and on `visualViewport`'s `resize`, the field scrolls into view, with `scroll-margin-bottom` as tall as the fixed bar |
| The bottom bar | Fixed, its destinations as links with `aria-current="page"`, an icon and a label each |
| Sheets | The catalog's drawer from the bottom under the `Brand System`'s tablet breakpoint, its side sheet above it: one piece, two placements |
| Installed | `@media (display-mode: standalone)` shows the app's own back where a screen has a parent, and pull to refresh on the lists that refresh |

| The field | `type` · `inputmode` | `autocomplete` |
|---|---|---|
| Email | `email` | `email`, `username` on sign-in |
| Phone | `tel` | `tel` |
| Amount, quantity | `text` · `decimal` (or `numeric` for whole numbers) | — |
| One-time code | `text` · `numeric` | `one-time-code` |
| Search | `search` | `off` |
| Password | `password` | `current-password` or `new-password` |

| `enterkeyhint` | On |
|---|---|
| `next` | A field followed by another in the same form |
| `done` | The last field when Save is a separate step |
| `send` · `search` · `go` | A message box · a search · a field that submits at once |

## Measured

Each gesture of a screen has the five actions of [ARCH-27](../../../spec/foundations/architecture/touch-checks.md#what-each-gesture-proves)
in `design-sweep.json`; the sweep runs them at 390 px with real touch events, with motion and under
reduced motion, and loads every screen there in each theme. What only a phone shows (the keyboard, the
safe areas, the vibration, the installed app) is checked by hand on one, or reported *not run*.
