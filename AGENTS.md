# OpenPEDD — instructions for agents

This repo is OpenPEDD. Its spec lives in `spec/`, written in OpenPEDD's own format. Read this before writing
anything. It does not repeat the rules: it points to where each one lives.

## Before writing

1. **Search the whole spec first.** If the thing already exists, reference it by ID; never define it twice ([`RULE-01`](spec/foundations/rules/writing.md#rule-01)).
2. **Analyze the alternatives first.** Before adding anything to the framework, survey exhaustively who already solves it, read their docs, code and issues, take the best of each and fit it to what is here. What is found goes to `spec/foundations/market/`, dated.
3. **Find where it goes**, top to bottom, and stop at the first match. Every kind of artifact, and how each is written, is in [Artifacts](spec/foundations/artifacts.md); the 19 items a product is defined with, in [the map of a definition](spec/foundations/architecture/definition-map.md):

| If it is… | It goes in | ID |
|---|---|---|
| A contradiction with something already written | Stop and resolve it now. Never park it | `DEC-nn` if it closes a `Q` |
| What a concept *is*, used by two or more modules | `spec/foundations/domain/` | `ENT-nn` |
| A rule for every stage or every document | `spec/foundations/rules/` | `RULE-nn` |
| How OpenPEDD is built | `spec/foundations/architecture/` | `ARCH-nn` |
| What we decided about the product as a business: problem, audience, pricing, north star | `spec/foundations/business/` | `BIZ-nn` |
| What we measured outside: competitors, tools, studies, with a survey date | `spec/foundations/market/` | `MKT-nn` |
| What a module does | `spec/modules/<module>/prd.md` | `FR-<MOD>-nn` · `NFR-<MOD>-nn` |
| Something not decided yet | `spec/open/questions.md` | `Q-nn` |
| A loose idea | `spec/open/ideas.md` | — |
| A name, or a name no longer used | `spec/foundations/glossary.md` | — |

## The rules that are never negotiated

| Rule | Where |
|---|---|
| One thing, one place | [`RULE-01`](spec/foundations/rules/writing.md#rule-01) |
| The body states what governs; history lives apart | [`RULE-02`](spec/foundations/rules/writing.md#rule-02) |
| IDs are never recycled | [`RULE-03`](spec/foundations/rules/writing.md#rule-03) |
| Token budgets per document | [`RULE-04`](spec/foundations/rules/writing.md#rule-04) |
| Names in English, with the shape the code uses | [`RULE-05`](spec/foundations/rules/writing.md#rule-05) |
| Structure goes in tables; a reason is said once | [`RULE-06`](spec/foundations/rules/writing.md#rule-06) |
| Say what it does; negatives only in `Out of scope` and security | [`RULE-07`](spec/foundations/rules/writing.md#rule-07) |
| A `Q` closes only with a new `DEC` | [`RULE-08`](spec/foundations/rules/writing.md#rule-08) |
| A contradiction is resolved on the spot | [`RULE-09`](spec/foundations/rules/writing.md#rule-09) |
| The spec changes only where a person sees each edit: listed in the PR's `Spec` section | [`RULE-10`](spec/foundations/rules/cycle.md#rule-10) |
| **To a person, say what an item says, not its ID**: the ID only in parentheses | [`RULE-20`](spec/foundations/rules/cycle.md#rule-20) |
| A claim about the current system cites the code that proves it | [`RULE-21`](spec/foundations/rules/cycle.md#rule-21) |
| A check that did not run is reported as not run | [`RULE-22`](spec/foundations/rules/cycle.md#rule-22) |
| Every kind of model is defined as the industry defines it, surveyed first | [`RULE-29`](spec/foundations/rules/writing.md#rule-29) |
| A many-to-many becomes two one-to-many through an associative entity | [`RULE-31`](spec/foundations/rules/writing.md#rule-31) |

## Language

Everything in this repo is in **English** ([`DEC-10`](spec/decisions/DEC-10-language.md)), in a plain,
direct style: short sentences, no filler.

## Frontmatter

Every document starts with:

```yaml
---
title: <name>
description: <one line>
owner: Kevin
version: "1.0"
updated: "YYYY-MM-DD"
status: draft | live          # spec/modules/ only, see ENT-03
---
```

## History

A document's `version` goes up with each change to it; its history is git ([`DEC-49`](spec/decisions/DEC-49-lean-records.md)).
The commit says what changed; the why lives in the document.

## Checks

```bash
pnpm build             # compiles the TypeScript packages to dist/ (pnpm install does it too)
pnpm check             # every check: pedd check, then the template's
pnpm pedd check        # the spec checks of pedd (packages/cli): frontmatter, links, size (a warning), status, criteria with their tests, the screen map against the modules, the items of a definition written before what they need (a warning), a datum written outside the item that decides it (a warning), loose items, team
pnpm pedd view         # every view of the spec as a map, in .pedd/view/ (pnpm run view: the framework map, in .pedd/map/)
pnpm check:links       # relative links to a missing file or anchor
pnpm check:size        # token budget per document (RULE-04)
pnpm check:template    # template/ scripts and guides match their sources
pnpm test              # the tests of every package (packages/reader, packages/cli), the scripts' and the skills'
pnpm typecheck         # the types of the scripts and the skills, which Node runs as .ts with no build (DEC-69)
pnpm lint              # Biome: its recommended rules, and the code formatted (pnpm format writes it)
```

Run them before committing. `check:size` only warns: a budget is a guide, never a gate (DEC-49). A guide in
`template/` names its `source`; when that source changes version, update the guide too.
