# Color: how a palette is built, and checked

**The product's palette wins** (its `Brand System`). This is how one is built when there is none, and
how any palette is checked (DEC-38, MKT-24). The values are the brand's; the method is not.

## Ramps

| Rule | Why |
|---|---|
| One ramp per hue, built in **OKLCH**: lightness falls evenly from the lightest step to the darkest, chroma peaks in the middle-dark steps | Even lightness is what makes steps predictable; OKLCH keeps a hue's look across steps |
| **Dark is its own ramp, tuned apart**, not the light one inverted: surfaces lift with elevation, saturation drops | An inverted ramp glares and loses depth |
| A gray ramp, slightly tinted toward the brand's hue, carries most of the screen | Pure gray next to a colored brand reads cold and unrelated |
| **Contrast is computed from the values, never assumed from a step number** | The same step differs by hue: Tailwind's blue-500 is L 62 %, yellow-500 L 79 % |

## Each step has one job

Twelve roles, as Radix Colors gives them; a ramp with other step names maps its steps onto these:

| Steps | Job | Example |
|---|---|---|
| 1 · 2 | App background · subtle background (a sidebar, a striped row) | `gray.1`, `gray.2` |
| 3 · 4 · 5 | Component background · its hover · pressed or selected | A ghost button, a selected row |
| 6 · 7 · 8 | Border of what is not interactive · of what is · strong border and focus ring | A card's border · an input's · focus |
| 9 · 10 | Solid fill, the most saturated · its hover | The primary button |
| 11 · 12 | Text of low contrast · of high contrast | Secondary text · body text |

So an agent never picks a color: it picks a job, and the job is a step. **Text is 11 or 12; a border
is 6, 7 or 8; nothing else is text or border.** On a light hue (yellow, lime, amber) step 9 takes dark
text, not white.

## The semantic tier on top

Code reads roles, not ramps (`tokens.md`): `color.bg.app` → `gray.1`, `color.text.muted` → `gray.11`,
`color.bg.danger.solid` → `red.9`, `color.border.input` → `gray.7`, `color.focus` → `brand.8`. A theme
remaps the roles; the components never change.

## Status and data

| Palette | Built so that |
|---|---|
| **Status**: danger, warning, success, info | Each is a full ramp with the same twelve jobs; a status is never only a color (WCAG 1.4.1): an icon or a word goes with it |
| **Categorical** (series of a chart) | Hues at similar lightness, in a fixed order, at most 5 to 8; past that, label the data directly. Start from a palette safe for color-vision deficiency (Okabe–Ito) |
| **Sequential** (one quantity) | One hue, lightness changing evenly; the darkest step is the largest value on a light theme |
| **Diverging** (above and below a point) | Two hues meeting at a light middle that means something (zero, the average, the target) |
| Every series against its background | 3:1 at least (WCAG 1.4.11) |

Never a rainbow scale: its lightness rises and falls, so it shows steps that are not in the data.

## Checking it

| Check | Passes when |
|---|---|
| [scripts/token-contrast.mjs](../scripts/token-contrast.mjs) `--ramps` | Each ramp's lightness falls without a step back; it lists, per ramp, the first step that is readable as text on the lightest and on the darkest background |
| [scripts/token-contrast.mjs](../scripts/token-contrast.mjs) `--fail` | Every pair the roles put together passes in every theme: text 4.5:1, large text, borders of inputs, icons and focus 3:1 |
| APCA | Read as advice only: it is proprietary and outside WCAG 3's draft; WCAG 2 is the gate |
| A color-vision-deficiency simulation of the data palettes | Every series stays apart |
