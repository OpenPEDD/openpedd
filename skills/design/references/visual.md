# Visual design: decisions and the numbers behind them

**The `Brand System`'s tokens and patterns decide first.** The values here are the defaults a
branding change starts from ([tokens.md](tokens.md)), and the tests a screen is held to.

## Hierarchy

| Rule | How to apply it |
|---|---|
| One thing is first per region | Rank the elements ([screens.md](screens.md)); give rank one to a single element |
| At most three levels of emphasis per region | Primary, secondary, the rest. A fourth level reads as noise |
| Change one property at a time | To rank something up, change size, or weight, or color, or position. Changing all four at once leaves nothing to rank the next thing with |
| Lower what is secondary before raising what is first | A muted color on labels does more than a larger heading |
| One primary action per view | A single filled button. The rest are secondary or quiet |

**Squint test:** blur the screenshot, or look at it at 25 %. What stands out must be what ranked
first. If it is a border, a badge or an illustration, the hierarchy is wrong.

## Type

| Decision | Default | Why |
|---|---|---|
| Scale | A ratio of 1.2 to 1.25 for the app; up to 1.333 for marketing pages. Five to seven sizes in all | Fewer sizes are what make a hierarchy readable |
| Body | 16 px; 14 px only in dense tables and secondary text | Smaller strains reading and fails zoom tests sooner |
| Line height | 1.4 to 1.6 for text, 1.1 to 1.3 for headings | Long lines need more air; large type needs less |
| Line length | 45 to 75 characters | Past 75 the eye loses the next line |
| Weights | Two, rarely three: regular and semibold | Each weight added weakens the others |
| Numbers | Tabular figures in columns and wherever numbers change in place | Digits of equal width line up and do not jitter |
| Families | One; a second only for code or for the brand's headings | Each family is one more voice |

## Spacing, grid and alignment

| Rule | Default |
|---|---|
| Every space comes from the scale | A base of 4: 4, 8, 12, 16, 24, 32, 48, 64 |
| **Space is named by its use**, never `padding` or `margin` in a token's name: **inset** (all sides of a box), **squish** (an inset with the vertical halved: buttons, table cells), **stretch** (the vertical grown: fields), **stack** (between things one above another), **inline** (between things side by side) | The same 16 means different things in a card and in a list; named by use, each can be retuned alone |
| The space inside a group is smaller than the space between groups | Proximity is how the eye groups; equal spacing everywhere groups nothing |
| One gutter per layout | The same gap between the columns of one layout |
| One left edge per column | Text, inputs and headings of a column start on the same line; icons hang outside it or inside the gutter |
| App layout | A fixed side navigation and a fluid content area, with a maximum width for reading text |
| A reading line | 50 to 75 characters (`max-width: 65ch`) |
| A form | One column at about two-thirds of the page; **each input as wide as its expected answer** (a postcode 5 characters, a year 4, a name 20), not stretched to the column: the width says what goes in it |
| Breakpoints | Where the content breaks, not where a device does; the `Brand System`'s widths are where it is checked |
| Marketing layout | A 12-column grid, with sections on a vertical rhythm from the scale |

## Color

How a palette is built, and the one job of each of its steps, is in [color.md](color.md).

| Rule | Why |
|---|---|
| Code uses roles, never raw colors: background, surface, text (primary, secondary, muted), border, primary, danger, warning, success, info, each with its "on" color | A role can be retuned for a theme or for contrast once; a raw color is fixed everywhere it was pasted |
| Saturated color is for action and state | When everything is colored, nothing signals |
| Color never says something alone | WCAG 1.4.1: add an icon, a text or a pattern |
| Text against its background: 4.5:1; large text (24 px, or 18.66 px bold) 3:1; borders of inputs, icons and focus 3:1 | WCAG 1.4.3 and 1.4.11 |
| Contrast is checked per theme, on the pair of tokens | A failure in many places is one token (MKT-06) |

## Sizing controls

| Rule | Default | Why |
|---|---|---|
| **Controls of one size share one height**: button, input, select, segmented control, tab | sm 32 · md 40 · lg 48 (and 24 for dense tables), each a step of the space scale | Side by side in a row, they line up without a nudge |
| An icon is sized by the text it sits with, centered on it, not on the baseline | 16 with 14 px text, 20 with 16 px | An icon larger than its text outranks the label |
| **A radius inside a radius is the outer minus the gap between them**, never below 0 | A card of 12 with 8 of padding holds a button of 4 | Equal radii nested look pinched at the corners |
| **Focus is one token**: a ring of 2 px, 2 px away, at 3:1 against what is inside and outside it | The ramp's step 8 ([color.md](color.md)) | WCAG 2.4.7, 2.4.11, 2.4.13 |
| Targets | 44 × 44 px wherever the pointer is a finger; 24 × 24 at least with a mouse | RULE-46, WCAG 2.5.8 |

## Density

Density is a set of tokens (comfortable and compact), not a value chosen per screen. A table row
is about 40 px compact and 48 px comfortable. A dense screen still keeps 24 px targets (WCAG 2.5.8).

## Surfaces, borders, shadows

Separate with the least that works, in this order:

1. **Space.** Most groups need nothing else.
2. **A background shift**: a surface one step from the page.
3. **A border**: one border color across the product.
4. **A shadow, only for elevation**: what floats over the page (a menu, a dialog, a dragged item).

A card with a border, a shadow and a different background at once uses three signals for one
boundary. The radius comes from its scale and grows with the size of the element.

## Icons

| Rule | Why |
|---|---|
| One set, one stroke, sizes from the scale | Mixed sets read as two products |
| An icon next to its text is decorative: `aria-hidden` | A screen reader would read it twice |
| An icon without text only for an action everyone knows (close, search, more), with an accessible name and a tooltip | An icon alone is a guess for everything else |

## Motion

The rule is [RULE-35](../../../spec/foundations/rules/interface.md#rule-35); how to apply it:

| Moment | Moves | Duration · easing |
|---|---|---|
| A control answers (press, toggle, check) | Color, or `scale(0.97)` on press | 100 ms · ease-out |
| A popover, menu or tooltip opens | `opacity` and `scale` from 0.95, from the trigger (`transform-origin`) | 200 ms · ease-out; closes in 150 · ease-in |
| A dialog enters | `opacity`, and `translate` from its edge | 300 ms · ease-out; leaves in 200 · ease-in |
| A drawer enters, from the bottom on a phone, the side above it (RULE-46) | `translate` from its edge | `motion.duration.drawer` 400 ms · ease-out; leaves in 300 · ease-in |
| A gesture (RULE-43) | `translate` under the finger, no transition; on release, complete or spring back | The surface's duration · ease-out, from where the finger left it |
| Something rendered already open | Its starting state, then the open one a frame later (`requestAnimationFrame`, or `@starting-style`) | Its own duration |
| A row is added, removed or reordered | `opacity`, and `translate` for the reorder | 200 ms; the space it leaves closes without animating height |
| A toast arrives | `translate` from its edge, `opacity` | 200 ms · ease-out |
| Opening a detail · Back · another destination of the bottom bar (RULE-53) | `translate` from the right, from the left, up 8 px; with `opacity` | 300 · 300 · 200 ms, ease-out; under reduced motion, a fade |
| A list's hover, a keyboard shortcut, typing, a tab inside a screen switched many times, the first load | Nothing | — |
| Reduced motion | Every `translate` and `scale` becomes `opacity`, or nothing | — |

A tooltip next to one already open shows at once. Page transitions (View Transitions) are used only
inside one document until they are Baseline across documents ([MKT-31](../../../spec/foundations/market/writes-and-motion.md)).
[scripts/scan-styles.mjs](../scripts/scan-styles.mjs) reports `transition: all`, a layout property,
a raw or long duration, and animations with no reduced-motion guard.

## What a screen is measured on

| Measure | Passes when |
|---|---|
| Distinct font sizes on one screen | All of them are in the type scale |
| Spacing | Every margin, padding and gap is a value of the scale |
| Colors | Every color in use is a token's |
| Contrast | Every text and every control passes for its size, in every theme |
| Emphasis | The squint test shows the item ranked first |

[scripts/scan-styles.mjs](../scripts/scan-styles.mjs) counts the values in the code;
[scripts/page-check.js](../scripts/page-check.js) measures the rendered page.
