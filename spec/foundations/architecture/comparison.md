---
title: The definition against the code
description: ARCH-36 · How each item is compared with the code, who settles a difference, and where something new found while building is written
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# ARCH-36 · The definition against the code

A definition is worth reading while it says what the code does. `pedd compare` reads both and says where they part, item by
item ([`DEC-76`](../../decisions/DEC-76-compared-by-item.md)). It never fails, and changes neither.

## The answers [#answers]

| Answer | Is | A person decides |
|---|---|---|
| `current` | Both say the same | — |
| `different` | Both have it, and it is not the same | Which one is wrong |
| `missing in the code` | Written, and the code has none | Build it, or take it out of the definition |
| `undocumented` | In the code, and nobody wrote it | Write it, or take it out of the code |
| `not comparable` | Nothing in the code can answer | — |

**The code is not copied into the definition**: a mistake in the code would become what was asked for.

## How each item is compared [#items]

*Alone*: read with no model. *An agent*: `verify` reads both and cites the file. *A person*: nothing in the code says it.

| Item | Alone | An agent | A person |
|---|---|---|---|
| `goal` · `roles` · `processes` | — | — | The client confirms it when the development touched it |
| `glossary` | Names no longer used, in the texts | A name in the code that is not the one written | — |
| `rules` | A rule no test names | What the code decides and no rule says | — |
| `entities` · `data` | Tables, columns, relations and values | Whether a column means what its field says | — |
| `general-requirements` | Its measure, when it has a number | Whether what measures it measures that | — |
| `brand` · `design-system` | Values and pieces off the system | The tone; two pieces that do the same | — |
| `use-cases` · `prd` | A criterion no test names | What the code does and no requirement says | — |
| `modules` | — | What each area uses of the others | The team confirms the cut still holds |
| `screens-and-navigation` | Routes no screen covers | Whether each screen serves its purpose | — |
| `permissions` | Actions in one side only | Whether each check stops who it should | — |
| `system` | — | Blocks and connections the drawing lacks | The team confirms the drawing |
| `environments` · `integrations` | Names of keys nobody wrote down | What each operation sends, and what happens when it fails | — |
| `authentication` | — | Providers, session length and second factor | — |

`pedd compare` reads the tables ([data model](../../modules/views/data-model.md)), the actions, the routes and the names of the keys. The rest of
*Alone* is read by `pedd check` (`criteria`, `complete`) and by `/design`'s `scan-copy`, `scan-styles` and `scan-pieces`.

| Read | How | Not read |
|---|---|---|
| Actions | Each action of the matrix, written between quotes in the code; and what the code asks `can(…)`, `require_permission(…)` and the like | A check that names no action |
| Routes | The pages of Next.js's app router, against the screens of `design-sweep.json` | Another framework's routes |
| Keys | The names the code reads from the environment, against `.env.example`, `turbo.json` and the definition. **Never a value** | — |

## Which stage does what [#stages]

| Stage | Reads | Writes | Compares |
|---|---|---|---|
| `specify` | What the client said, and the items a change reaches | The items, in the order of the [derivations](derivations.md) | — |
| `design` | Brand, Design System, Screens, PRD | Screens, and a piece added to the system | Values and pieces against the system |
| `build` | Its pack | Code, and [what it found](#new) | — |
| `verify` | The definition, the code and the tests | Nothing: it reports | `pedd compare --against <base>`, only the items the development touched |
| The monthly review | Everything | The report | `pedd compare`, every item ([`ARCH-32`](code-review.md)) |

## Something new found while building [#new]

It is written where it is decided, in the same pull request, and listed in its `Spec` section.

| New | Goes to |
|---|---|
| A word a person reads, or a name in the code | The Glossary, with its label in **each** language; then the texts and the code |
| A datum or a state | Entities |
| A condition | Rules, if it holds in several places; the PRD, if in one |
| An action | Permissions |
| A piece | The Design System |
| A screen | Screens and Navigation |
| A service | System Structure and Integrations |
