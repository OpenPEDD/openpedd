---
name: design-catalog
description: Document a product's existing components as a catalog an agent can read - for each piece, a docblock that says what it is for, when to use it and when not; a story per variant and state; its status (experimental, stable, deprecated with its replacement); and its stories run with axe in light and dark - without changing what any piece does. Use on adopt, before the first design change of a product whose components exist but are undocumented, when scan-pieces lists pieces an agent cannot pick, or when someone asks to "document the components", "armar el catálogo", "escribir las stories", "Storybook", "docblocks". Proposes deprecations; removes nothing.
---

<!-- Source: OpenPEDD spec The design system v1.0 (the catalog), DEC-38 v1.0, RULE-33 v1.0, MKT-06 v1.1 and ARCH-25 v1.3. Change those first, then this file. -->

# Design catalog: what exists, readable by an agent

**A piece the catalog does not show does not exist for an agent**: it reads the docblock above a
story's meta to pick a piece, and redraws one when there is none. You document the pieces that exist.
**You change no behavior and no prop**; what should change becomes a proposal.

## Before writing

1. **Read now**: *A component* and *A component's life* in [../design/references/tokens.md](../design/references/tokens.md), and *Each control* in [../design/references/states.md](../design/references/states.md).
2. **Vendor folders** (shadcn's `components/ui`, a generated library) are never edited: document the product's wrapper of each, or propose one. Name them to the next command with `--vendor`, so they are listed apart and not first.
3. **The list, most used first**: `node <design skill>/scripts/scan-pieces.mjs --dirs <the catalog's folders> --vendor <the vendor folders> --list --usage <the app's folders>`. Every piece with no docblock, no story, no docblock above its meta or no status tag is on your list, in that order.
4. **The catalog tool**: Storybook (with `addon-vitest` and the a11y addon) or what the project uses. Without one, write the docblocks and statuses only, and propose the tool as a delta to the `Brand System`.

## Each piece, most used first

1. **Read it and how it is used**: its props, its variants, and every call site in the app (`grep "<Piece"`). The variants and states come from there, never invented: a story of a state the piece cannot reach misleads.
2. **Its docblock**, above the component and above the stories' meta (the one an agent reads):

   ```tsx
   /**
    * One empty state per screen: icon, title, one line, and the action that fills it.
    * Use when a list, a table or a whole screen has nothing to show.
    * Not for an error loading data: that is `ErrorState`. Not for a search with no results inside a
    * populated list: that is `EmptyState` with `variant="filtered"`.
    */
   ```

   One line on what it is for; *Use when*; *Not for*, naming the piece to use instead.
3. **Its stories**: one per variant, and one per state the piece really has (`default`, `hover`, `focus-visible`, `disabled`, `invalid`, `busy`, `selected`; with no content, with the longest content), on copy that looks real. Interactive states get a `play` function. **Follow how the catalog groups its stories**: a file per piece, with `component:` in its meta (the docblock above that meta is the one an agent reads), or a file per category, where each story renders the pieces it shows; `scan-pieces` maps both.
4. **Its status**: `@stable` only with two real uses, a story per state, its docblock, and axe green in light and dark; otherwise `@experimental`. A piece with no tag reads as *unknown*.
5. **Run its stories** with axe, in light and dark: the runner (`addon-vitest`) when the project has one; otherwise build it once (`npx storybook build -o <a temporary folder>`) and run `node <design skill>/scripts/axe-stories.mjs <that folder> --prefix <the pieces' ids>` with one `--globals` per theme the catalog switches, written as its toolbar sets them (`--globals theme:light --globals theme:dark`; a custom global such as `scheme:dark` beside `addon-themes`, the same way). A failure is not fixed here: it is a finding on the piece, or on the token when many pieces share it (`token-contrast`).

## Pieces that do the same thing

Two pieces with the same job (`Modal` and `Dialog`, two empty states): the one used most stays; the
other gets `@deprecated Use <Piece>. <date>` in its docblock, and a `proposal` delta says why. **Nothing
is removed**: removing is a change of its own, after `scan-pieces` finds no use left.

## Leave

- The docblocks and stories, one commit per group of pieces.
- A `proposal` delta to the `Brand System`: the catalog, each piece with what it is for and its status, and the deprecations proposed.
- A report: pieces documented out of the list, stories written, axe failures found and where, the pairs of pieces that do the same thing, and what you would improve (RULE-25). `scan-pieces --list` run again: what is still missing, and why.

## Never

- Change a piece's behavior, props or look while documenting it.
- Invent a variant or a state the piece does not have.
- Remove a piece, or edit vendor code.
- Mark a piece `stable` without the evidence.
