# Identity: logo, color, type, imagery, motion

Each choice names the trait it serves. The values go to `packages/brand` ([assets.md](assets.md)).

## A direction

Two or three, built around the mark the person picked ([logo.md](logo.md)), each complete enough to
judge: a palette (brand colors and the neutral they sit on), a type pair (display and text), an image
style (one photo or illustration and one icon). **Drawn on the product's own screens and site**, never
on an empty board: a brand is judged in use. Side by side, in Claude Design first; in code without
it, saying so.

## Color from the client's images

When the client brings images (a photo of the place, its packaging, a sign, a reference they like),
the palette's candidates are **measured** from them before anything is proposed:

| Step | How |
|---|---|
| Describe | What each image shows, and which parts are the brand (the sign, the label) and which are only scene (sky, skin, a wall) |
| Measure | Draw each image in a browser canvas, sample its pixels, group them in OKLab (k-means, 6 to 10 groups); each color with its hex and **its share of the surface**, the scene left out |
| Choose | From the measured colors: the one most the brand's (not the most frequent), a dark ink and a light paper among them or near them, at most one accent. Each with the trait it serves and the image it came from |
| Check | Each against white and near-black; the one that will be the brand color, as a UI step (below) |

A photograph's colors are softened by light: the brand color may be the measured one made a little
cleaner, never another hue. Say which were taken as measured and which adjusted, and by how much.

## The logo

How it is made: [logo.md](logo.md). What the guidelines declare of it:

| Part | Rule |
|---|---|
| Versions | Primary, symbol (the mark alone), wordmark; each for light and dark, and in one color |
| Clear space | Measured in a unit of the mark itself (the symbol's height, a letter of the wordmark), never in pixels |
| Minimum size | In px and mm; the symbol under it, the wordmark never |
| Backgrounds | The tokens each version may sit on; on a photograph, only on its plate |
| Misuse | Stretched, recolored, rotated, effects, rearranged, on a busy background |
| Files | SVG with `viewBox` and `<title>`, through SVGO's default (which keeps both), no script, no outside reference |

All of it in `logo.json` ([the format](../../../spec/foundations/brand/guidelines.md#logo-json)).
`brand-check` measures each version's contrast on each allowed background: its strongest color at
3:1, and any color under 1.5:1 reported.

## Color

| Rule | Why |
|---|---|
| The brand palette: each color with a role (primary, accent, ink, paper, a support color) and how much of a surface it takes | A palette without roles is used at random |
| **The exact brand color is one solid step of its UI ramp** (step 9 in Radix's scale), the rest derived around it in OKLCH | The brand stays recognizable in the product (MKT-34) |
| A brand color that fails as a UI color (a light yellow, a pale teal) stays a `brand` role for brand moments; actions take the nearest step that passes, and the guidelines record the ratio | Contrast is not traded for brand |
| `brand` is a role of its own, apart from action, focus, selection and links | Atlassian's rule: selection drawn in brand reads as a button |
| Print: CMYK through an ICC profile, Pantone only from a licensed lookup; only when the product prints | A converted Pantone is a guess |
| A color used only off screen (packaging) is marked `uiStep: "none"` with its reason | `brand-check` asks for it otherwise |

## Type

| Rule | Why |
|---|---|
| A display family and a text family at most, plus mono if the product shows code; the interface may use the text family alone | Each family more is weight and a decision to keep |
| Each one's license in `fonts.json`: OFL fonts (Google Fonts) may be self-hosted and used in a logo; Adobe Fonts may not be self-hosted; a foundry's license is bought per use (desktop, web, app) | Using a font is a legal act |
| Self-hosted (`next/font`), with a fallback of the same metrics (Fontaine, Capsize) | Nothing moves when it arrives |
| The logo's wordmark is outlined in the SVG, never set live in a font | It must not change with the font |

## Imagery

| Part | Declares |
|---|---|
| Photography | What it shows (real people at work, the product in use), light, crop, what never (stock handshakes) |
| Illustration | A style with its stroke, palette and when it is used (empty states, onboarding, the site) |
| Icons | One set, one stroke, sizes from the scale (the `Brand System`'s icons) |
| Graphic devices | A shape or pattern from the logo, and where it may appear |
| Data | Charts use the `Brand System`'s data-visualization palettes |

Each with two examples and one counter-example in `packages/brand/examples/`.

## Motion character

Inside the product, RULE-35 governs. The brand says only its character (precise, soft, quick) and
what may be more expressive outside the product: a launch video, the site's hero.
