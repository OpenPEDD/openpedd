# A rebrand: audited, behind an opt-in, rolled out, then retired

The phases are in [the brand](../../../spec/modules/design/brand.md#a-rebrand). How each is done:

## Audit

```bash
node <brand skill>/scripts/scan-brand.mjs apps packages --name "<the name>" --brand packages/brand --color <each old color>
```

Each item it lists becomes a row: the touchpoint, where, and **keep, change or remove**. What is kept
is the equity, and says why (people recognize it, it is registered, it is in a URL). Add what no
script sees: the app stores, social profiles, the domain, printed pieces, partners' copies, the
help center's screenshots.

## Behind an opt-in

| Part | How |
|---|---|
| Color | The new brand's tokens as a theme (`data-brand="next"` or the product's theme switch): the semantic tokens point to the new ramps, the components do not change |
| Type and icons | Migrated in code: a type scale or icon set changes the components; a codemod may suggest, a person reviews every change |
| The flag | The product's feature flag decides who sees it (`Delivery Pipeline`), first the team, then a growing share |
| Measured | The sweep runs the whole product in both brands; `token-contrast` in both |

## Rolled out

Icons and the logo first (the most seen, the cheapest), then the site, then the product, then emails
and documents. Inside the team before outside. Each touchpoint's row is marked done with its
evidence (the screenshot, the deployed URL).

## Retired

The new brand becomes the default; the old tokens, assets, theme and flag are removed in one change;
`scan-brand` with the old colors and name spellings finds nothing. A new domain keeps its redirects at
least a year, and the search engine's change-of-address tool is used.

## Perception

When people are reachable, the same desirability words before and after ([strategy.md](strategy.md#tested-with-people)):
the rebrand moved toward its traits, or it did not.
