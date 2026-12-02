# The files: `packages/brand`

One package holds every value of the brand; `packages/ui`'s tokens reference its colors, and the
apps import its icons and fonts. The guidelines link here and never copy a value.

```text
packages/brand/
  tokens/brand.tokens.json   # DTCG 2025.10: color.brand.*, the font families; packages/ui references these
  logo.json                  # versions, unit, clear space, minimum size, backgrounds, misuse
  logo/                      # primary, symbol, wordmark × light, dark, one color (SVG)
  icons/                     # icon.svg, favicon.ico, apple-touch-icon.png, icon-192/512, maskable-512, site.webmanifest
  og/                        # the share image template (code) or its static images, 1200×630
  email/                     # the logo for email, a dark-mode variant; the BIMI SVG when the product sends mail
  fonts/ · fonts.json        # self-hosted files; each family's roles, license, source, self-hosted
  examples/                  # imagery: two examples and one counter-example per part
  DESIGN.md                  # Google's format, written from the tokens, for the tools that read it
  CHANGELOG.md               # what changed, when it took effect
```

## Icons

| File | Rule |
|---|---|
| `icon.svg` | The symbol, with a `prefers-color-scheme: dark` style inside if it needs one |
| `favicon.ico` | 32 px (48 also fine), for what does not read SVG |
| `apple-touch-icon.png` | 180×180, **opaque**: iOS fills transparency with black; the logo at about 140 px inside |
| `icon-192.png` · `icon-512.png` | In the manifest with `purpose` `any` (or none) |
| `maskable-512.png` | Its own file, `purpose: "maskable"`, the logo inside the central circle of 40 % radius; never `"any maskable"` |
| `site.webmanifest` | `name`, `short_name`, `icons`, `theme_color`, `background_color` |

In Next.js the app's `app/icon.svg`, `app/apple-icon.png` and `app/manifest.ts` import or copy these.

## The share image

A template in code (`next/og`, Satori) with the brand's fonts passed as data, the page's title and
the logo: 1200×630, an `alt`, under 5 MB. Static images, if any, go in `og/`.

## Email

A transparent PNG logo with an outline or a dark variant, since clients invert colors unevenly. A
logo in the inbox (BIMI) needs DMARC at enforcement, an SVG Tiny PS, square, under 32 KB, and a mark
certificate that usually needs a registered trademark: list it for the person; the agent does not
buy or file anything.

## `fonts.json`

```json
[{ "family": "Acme Sans", "roles": ["display", "text"], "license": "OFL-1.1",
   "source": "Google Fonts", "selfHosted": true, "files": ["fonts/acme-sans.woff2"] }]
```

`brand-check` reads the license inside each TTF, OTF or WOFF and compares it; it cannot read WOFF2's,
and says so. With `--fonts-in apps` every font file in use must be listed.

## `DESIGN.md`

Written from the tokens, in Google's format (YAML colors, typography, rounded, spacing; the prose
sections), for Stitch, Impeccable and the agents that read it. `brand-check` fails when one of its
colors is not a token's. It is a view: change the tokens, then write it again.

## The page a person reads

The docs app (or Storybook) gets a brand page built from `packages/brand`: the promise and traits,
each part of the guidelines, and downloads of the logo set, icons and fonts' licenses. A PDF, if the
client asks for one, is exported from that page and dated.

## The name

Search the trademark registers of each market the `Business` names (USPTO, EUIPO's TMview, WIPO's
Global Brand Database, the country's office) for the name in the product's classes; list what was
found, and say the person and their attorney decide.
