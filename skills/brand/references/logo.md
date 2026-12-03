# The mark: concepts, built in black, tested, shown in greyscale

Step 3 of [the brand](../../../spec/modules/design/brand.md#making-a-brand). Adapted from
[logo-design](https://github.com/kaankiziltug/logo-design-skill) (MIT, MKT-34). **When that skill is
installed, run its phases 1 to 6 for the mark**: its checkpoint is this step's, and its `svg_audit`,
`preview_sheet` and `concept_sheet` stand in for `logo-sheet`. Its library of logos is for study:
never trace one, nor ship anything that resembles one. Without it, this file is the process.

A logo **identifies, it does not explain**: one idea, simple, its own in the category, alive at 16 px
and in one color.

## Before drawing

| Step | Does |
|---|---|
| The brief | The exact name, what the product does, the audience, the traits (from step 1, not new adjectives), the competitors from `Market`, what the client already has (a sign, packaging, a seal: equity) |
| The clichés | The category's, listed and off-limits unless given a fresh form: for food from the countryside, a wheat ear, a cow, a farmhouse, a rising sun; for fintech, an arrow up, a shield, a globe |
| A word map | The name, the offering, each trait, the promise → nouns, metaphors, opposites; the intersections are the concepts |
| The mark type | At least two of: wordmark, letterform or monogram, symbol (pictorial or abstract), emblem, combination. A long name shown small wants a symbol; a short, distinctive name may be a wordmark |

## Concepts

Eight to twelve, **one sentence each**, across mark types, each with a twist a competitor's logo could
not claim. Score them (clear idea, distinct, simple, relevant to a trait, strong at 16 px) and build the
**three strongest and most different**. One-liners are cheap; builds are not.

## Built in black

- Describe the construction first (shapes, radii, angles, grid unit), then write the SVG: `viewBox="0 0 256 256"` for a symbol, height 256 for a lockup, a `<title>`.
- Solid black on white, no color yet. Few anchors, arcs for round geometry, clean angles (0, 15, 30, 45, 60, 90°), one stroke weight, one radius.
- **Negative space is a real hole** (`fill-rule="evenodd"`), never a light shape painted on top: a painted shape disappears in one color.
- No live `<text>`: letters are paths. A typeface drawn in a logo needs a license that allows it (`fonts.json`).
- Keep each iteration (`concept-a-v1.svg`, `-v2.svg`).

## Tested, at least twice

```bash
node <brand skill>/scripts/logo-sheet.mjs a.svg b.svg c.svg --names "A,B,C" --notes "idea A|idea B|idea C" --refs <competitors' marks> --grey -o logo-sheet.html
```

Open it in a browser, screenshot it, and **look**: drawing an SVG in code is drawing blind.

| Test | Passes when |
|---|---|
| Sizes | The idea survives 16 px in real pixels; if not, a simpler cut for small sizes |
| One color, reversed | Black alone and white alone still read; the reversed one does not look heavier (thin it 2–3 % if it does) |
| Greyscale | Parts still separate by value, not by hue alone |
| Squint, mirrored, rotated | The silhouette is its own; no accidental letter, body part, symbol or hazard sign |
| Craft | Every changed letter still reads as itself; every junction clean (no notch, sliver, lump); overshoot on round and pointed forms; optical center slightly above the geometric |
| Beside the competitors | It stands apart; if it feels familiar and is not yours, it is someone else's |
| The audit | No `fail`; each `warn` fixed or answered |

What passed, what was adjusted and what is left for a person (the register search, a reverse image
search) goes to the guidelines' Logo part.

## Shown, then stop

The three concepts **in greyscale** (color starts taste debates before the idea is judged), each with
its idea in one sentence, the trait it serves and one honest risk, and a recommendation. **Wait for the
person's pick.** Color, lockups, the small cut, icons and the rest of the kit come only for the picked
mark, in steps 4 and 6.

## A client's logo

Refresh before replacing: list what people recognize (the color, a shape, a letter, the name's type),
in order; keep the strongest one or two. Redraw with fewer anchors, simplify, unify weights, retune
spacing, build the missing versions (symbol, reversed, small cut). Show before and after at the same
sizes. Replace it only for a reason the `Business` gives (a new audience, a new offering, a mark that
fails small or in one color).

## A logo that exists only as an image

On `--extract`, a logo the client has only as a photo, a PNG or a PDF is **redrawn, not redesigned**:
the same shapes, proportions and letters, as clean vectors. Crop the cleanest image, trace it in SVG
over it, and compare with `logo-sheet <logo>.svg --trace <image>`: the SVG over the image at half
opacity, and side by side. A difference is a defect of the drawing, unless the person asks for it.
Letters set in a typeface are matched to that typeface (its name and license in `fonts.json`) and
outlined. What could not be read from the image (a hidden part, an exact curve) is listed for the
person, with the client's original file asked for.

## Never

- Draw the product literally (a tooth for a dentist), or a cliché with no twist.
- Initials in a stock font left as they are.
- More than three colors without a reason; a gradient or shadow rescuing a weak form.
- Details under 1/48 of the mark, hairlines, gaps that close at 16 px.
- Show a concept you did not render and look at, or claim a test that did not run.
