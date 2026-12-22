---
title: Glossary
description: An item of Domain · what each thing is called, on screen and in code
owner: Kevin
version: "1.4"
updated: "2026-12-22"
---

# Glossary

An item of **Domain** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | What each thing is called, on screen and in code |
| **Its elements** | Each name: the one used in code, its words per language, and the names no longer used |
| **Needs first** | [Processes](processes.md) |
| **Opens** | From the processes and the industry's documents; from the [Initial Assessment](initial-assessment.md) too, for the words already in use |
| **Done when** | Every thing the processes handle has one name, in every language of the goal |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | The one name each thing takes, and which names stop being used. Decided by: the client | `answered` |
| Source | [Processes](processes.md), the documents of the [Initial Assessment](initial-assessment.md) and the industry's own words; the client says which word they use | `answered` |
| Transformation | Every thing a step handles is listed as it was said. Two words for one thing: one stays, the other goes to the names no longer used. One word for two things: each gets its own name. What has data or states of its own becomes an [entity](entities.md) | `answered` |
| Standard | [The form](#the-form). One name, one meaning, one label per language | `answered` |
| View | [Terms and texts](#the-view), in one list with a search | `answered` |
| Freshness | A development adds, changes or retires a name: `specify` writes it with every language, `design` and `build` write the texts with it, `verify` checks both | `answered` |

## The form [#the-form]

`foundations/glossary.md`. **Asked** of a person · **read** from a document · **proposed** by the agent and confirmed.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| `Name` | Proposed | — In English, as the code writes it | Code and spec say the same |
| `Is` | Asked | How would you explain it to someone new? One line | Two people mean the same |
| `Defined in` | Proposed | — A link to its entity or role; empty when the line is enough. With it, `Is` keeps one line of 20 words at most ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) | Not writing it twice |
| One column per language | Asked | What do you call it? Do others call it another way? | What a person reads ([`DEC-33`](../../../decisions/DEC-33-names-per-locale.md)) |

Names no longer used, in their own table:

| Field | Filled | What is asked |
|---|---|---|
| `Old name` | Read · Asked | Is there a word that should no longer be used? |
| `Now` | Proposed | — The name that takes its place |
| `Applies to` | Proposed | — `always`, the word is wrong anywhere; or the one thing it no longer names. *Today* is no longer the home screen, and is still a word |

**When a term becomes an entity:** it has data of its own that is kept, or it goes through states. Otherwise it stays a line here.

## Terms and texts [#terms-and-texts]

| | Terms | Texts |
|---|---|---|
| What it is | The name of a thing: *Order* | What the product shows: *The order could not be saved* |
| Where it is written | Here | In the code's language files |
| How the other reads it | The code takes the name from here | The view reads them from the code; they are never copied here |

## What is checked [#checks]

| Found | By | When |
|---|---|---|
| A term with no label in a language | The `glossary` view lists it; today it warns | `pedd check` |
| A text missing in a language | The project's own check of its language files ([`ARCH-10`](../testing.md)) | Every PR |
| A name no longer used, in a text | `scan-copy`, in every language: `always` fails, the rest is listed for a person to read ([`DEC-67`](../../../decisions/DEC-67-glossary-rules-branch-checks.md)) | `verify` |
| A text written in the code, not in a language file | The project's linter, set up as [`MKT-43`](../../market/glossary-and-rules.md) shows | Every PR |
| A label that two names share | `complete` warns, for a person to say whether they are one thing ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)) | `pedd check` |
| A term with its own page and more than 20 words here | `repeated` warns ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) | `pedd check` |

Why a name is not simply forbidden: on a real product, 17 of its 51 old names still appeared in the texts. Some were left
behind, and others were plain words, such as *more* and *today* ([`MKT-43`](../../market/glossary-and-rules.md#proof)).

## The view [#the-view]

A list with a search and two tabs, *Terms* and *Texts*, a column per language. Searching a name no longer used leads to the one
used now. Open, a term says what it is, where it is used and the development that brought it.
