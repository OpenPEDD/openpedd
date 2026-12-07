# Responsive: every width, long text, touch

The widths a screen is checked at are the `Brand System`'s. When it names none, use 320, 375, 768,
1024, 1280 and 1440 px, plus a 1280 px window zoomed to 200 %. **Design from the narrowest**: what
fits at 320 px is what the screen is really about.

## Each pattern, narrow

| Pattern | At narrow widths | Never |
|---|---|---|
| Main navigation | On a phone, a bottom bar of four or five destinations and a "More" for the rest (RULE-46); a drawer only for what does not fit there, with the current place still named in the header | Squeezed to icons nobody can read; a menu button as the only way around |
| Table | The columns that matter most stay; past that, each row becomes a card with the same fields in the same order. When the table must stay a table, it scrolls inside its own container with the first column fixed | The whole page scrolls sideways |
| Form | One column, fields full width, the right keyboard (`type="email"`, `inputmode="numeric"`) | Two fields side by side that crush their labels |
| Dialog | A drawer from the bottom, its actions within the thumb's reach and reachable without scrolling past the content (RULE-46) | A centered box wider than the screen |
| Side panel | A drawer from the bottom on a phone, from the side on a tablet or a desktop: one piece, two placements (RULE-46) | A panel that covers the content it relates to, with no way back |
| Toolbar or row of actions | The primary action stays; the rest go into a "More" menu | Wrapping onto three lines |
| Fixed bar or floating button | Leaves the safe area clear (`env(safe-area-inset-bottom)`, RULE-47), does not cover the last item of a list, and never hides the focused element (WCAG 2.4.11) | Covering the "Save" button of the form under it |
| Images and media | Keep their aspect ratio (`aspect-ratio`, width and height set); sizes by `srcset` | Stretching, or shifting the layout as they load |
| A component that lives in several widths (a card in a grid and in a sidebar) | Adapts to its container (container queries), not to the window | Breakpoints that assume the window is the container |

## Long text

Check every screen again with a **pseudo-locale** (about 40 % longer, with accents), and with the
longest values of the `Test Data`. **A pseudo-locale transforms only the literal text** of each
message, never an ICU argument or the names of its branches: one that wraps the whole message breaks
every plural and shows raw keys of its own. When the project's does, use its second locale as the
long-text proxy (Spanish and German run 20–35 % longer than English), and say so in the report.

| Rule | How |
|---|---|
| A flex or grid child that holds text can shrink | `min-width: 0` on it. Most overflows come from this missing |
| Identifiers, emails and URLs wrap | `overflow-wrap: anywhere` where they appear |
| Truncation keeps the full text reachable | Ellipsis with the full text in a tooltip or on the detail; never on the one value that identifies the record |
| Buttons and badges grow with their text | No fixed width on anything that holds copy |
| Numbers and dates use the locale | `Intl` formats; a column of amounts keeps tabular figures |

## Touch

Gestures, the phone's frame and how to build them: [touch.md](touch.md).

| Rule | Why |
|---|---|
| Where the pointer is a finger, every target 44 × 44 px at least; 24 is WCAG 2.5.8's floor, never the goal (RULE-46) | A finger is not a cursor |
| The primary action of the screen sits at the bottom, in the thumb's reach; what is only read goes up (RULE-46) | One hand, one thumb |
| What appears on hover is always visible where there is no hover (`@media (hover: hover)` to hide it only for mice) | Touch has no hover |
| No gesture is the only way: a swipe has a button, a drag has a menu (RULE-42, WCAG 2.5.1 and 2.5.7); only the gestures of RULE-45 | Gestures are invisible and some people cannot make them |

## Done when

No horizontal scroll at any width, every action reachable, nothing clipped, in every state and in the
pseudo-locale (closing pass 1). [scripts/page-check.js](../scripts/page-check.js) lists what
overflows and what is clipped at the current width; run it at each one.
