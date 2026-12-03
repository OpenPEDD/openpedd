---
name: design-brand
description: Run the branding change of an OpenPEDD product, right after its business context and before any PRD - its identity first (the client's brand, or a brief and two or three directions the client picks from), then its design system - primitive and semantic tokens in the W3C DTCG format, scales for space, type, radius, shadow, motion and layers, light and dark themes with every contrast pair tested, the first components in packages/ui, each with a story per state, its DESIGN.md and its Voice & Tone. Use when a product with screens has no Brand System, when the client answered "make one" ("armemos la marca", "no tengo marca"), when someone asks to "create a design system", "armar el design system", "design tokens", "dark mode", or to add a token, scale, theme or catalog component. Extracts from what exists before choosing anything new.
---

<!-- Source: OpenPEDD spec The design system v1.2 (the branding change), Brand System v1.2, DEC-52 v1.0, DEC-38 v1.0, MKT-24 v1.0, ENT-02 v1.12 (Brand System), RULE-33 v1.0, MKT-06 v1.1, MKT-21 v1.0 and DEC-37 v1.0. Change those first, then this file. -->

# Design brand: the system screens are made of

You settle the product's identity, then build its design system, or extend the one it has, in code
(`packages/ui`, with its `DESIGN.md`) and in the `Brand System` foundation, edited on the change's
branch and listed in the PR's `Spec` section. **What exists is extracted before anything is
chosen**, and the project's own way of keeping tokens stays.

## Before building

1. **Read now, in full:** [../design/references/tokens.md](../design/references/tokens.md), then *Type*, *Color* and *Spacing* in [../design/references/visual.md](../design/references/visual.md).
2. **What exists**, each with its file (RULE-21): token files, the theme, the CSS or Tailwind config, the UI library and its wrappers, the logo and any brand files the client gave. If the product has screens, run `/design-audit` scoped to the branding change first: its census is the evidence.
3. **The answer** the client gave in the definition: *I have one* (a link, files) or *make one*. *Later* is not this skill's: the `Brand System` stays `pending` and the screens use the UI library's default theme.

## The identity, first

**With a brand**: its files are the evidence; record the logo's files, clear space and smallest size in *Identity*, and go to the steps.

**Without one**, before any token:

1. **The brief**, in one sheet (RULE-26): three words of personality; the audience, from `Business Context`; two or three brands the client likes, and why; the competitors to look apart from.
2. **Two or three directions**, each a palette's seed colours, a type pairing and a radius and density, applied to **the same two or three sample screens** (a list, a form, an empty state), in light and dark, as real pages the client opens. Each passes the contrast test before it is shown.
3. **The client picks one**; the others stay in *Identity* with a screenshot and why they lost.
4. **The logo** is the client's or a designer's. With none, propose a **wordmark**: the product's name in the chosen type, with its weight and spacing, as a start the client can replace. Never present a model's drawing as the final logo.

## Steps

1. **Primitives from evidence.** From the census and the brand files, the palette, type families and raw scales actually in use. Near-duplicates (`#333` and `#343434`, 15 and 16 px) collapse into one primitive; list each collapse, so the person sees what moves.
2. **The palette**, as [../design/references/color.md](../design/references/color.md) builds it: a ramp per hue in OKLCH from the brand's colors, dark tuned apart, **each step with its job**; status ramps (danger, warning, success, info) with the same jobs; the categorical, sequential and diverging palettes if the product shows data. Then the **semantic roles** on top (`color.bg.app` → `gray.1`, `color.text.muted` → `gray.11`, `color.focus` → `brand.8`), each with its "on" color. Code reads only the roles.
3. **The scales**, from `tokens.md`'s defaults unless the evidence or the brief says otherwise: space named by use (inset, squish, stretch, stack, inline), type, **one control height per size shared by every control**, radius (nested: the outer minus the gap), focus (2 px ring, 2 px offset, 3:1 on both sides), shadow, motion, layers, widths and density ([../design/references/visual.md](../design/references/visual.md), *Sizing controls*).
4. **Themes and the test**: light and dark as modes of the semantic tier. **Write a test that checks the contrast of every pair of tokens that meets on screen, in each theme**: `node <design skill>/scripts/token-contrast.mjs <the theme file> --pairs <the Brand System's roles> --fail` in the test suite: the roles' table lists every pair that meets on screen (text or mark, what it sits on, the ratio it needs), so the test reads the decision, not the names. Run it with `--ramps` once: each ramp moves without a step back, and the step each role uses really reads as its job (text 4.5:1, borders and icons 3:1). A pair that fails is fixed in the token.
5. **Where it lives.** In the project's existing format; with none, DTCG JSON in `packages/ui`, with its build to CSS variables and the stack's theme. Never a second source next to the first.
6. **The first components** the first screens need, wrapping the UI library: one prop per axis (`variant`, `size`), the states of [../design/references/states.md](../design/references/states.md) (*Each control*), **one story per state**, and the docblock above `meta` saying when to use it and when not. Each story passes axe in light and dark.
7. **Enforcement and life**: the linter rule the stack allows, refusing raw values outside the token files. `packages/ui` gets semver and a changelog grouped as Added, Changed, Deprecated, Removed, Fixed, Security; each piece its status in its docblock (`@experimental`, or `@deprecated Use <Piece>. <date>`), which `scan-pieces` reads ([../design/references/tokens.md](../design/references/tokens.md), *A component's life*).
8. **`DESIGN.md`** in `packages/ui`, in Google's format: the semantic tokens' values in its YAML, regenerated from the token files (never typed by hand), then *Overview*, *Brand* (the identity), *Colors*, *Typography*, *Layout*, *Elevation & Depth*, *Shapes*, *Components* and *Do's and Don'ts*, each a few lines with the why. It is what an agent reads first.
9. **`Voice & Tone`**: three traits, each with what it is and what it is not, and a before and after of real copy from the first screens.
10. **The `Brand System`**, edited on the branch: identity, the tokens and their tiers, the scales, the themes, the widths, the patterns decided, the catalog with each piece's use, and what was collapsed; its `status` from `pending` to `draft`. Each edit is listed in the PR's `Spec` section. A token or piece added later goes the same way, saying why none fit (RULE-33).

## Done when

Every color, space, size, radius, shadow and layer in `packages/ui` comes from a token; the contrast
test is green in every theme; every component has a story per state with its docblock and passes axe;
`DESIGN.md` matches the tokens; the `Brand System` and `Voice & Tone` are written and listed in the PR.

## Never

- Invent a palette when the brand or the code already has one.
- Present a logo drawn by a model as the final one.
- Pick the direction for the client.
- Overwrite the project's config or token files wholesale: extend them, one reviewed change at a time.
- Ship a theme whose contrast was not tested.
- Edit the vendor's generated components: wrap them.
