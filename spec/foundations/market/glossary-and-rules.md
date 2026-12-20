---
title: Glossaries and business rules
description: MKT-43 · What a term and a business rule carry, how names no longer used are handled, and what tools check alone. Surveyed 2026-12-20
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# MKT-43 · Glossaries and business rules

Surveyed on 2026-12-20. Every page below was opened; what could not be read is said at the end.

## Glossary

| Source | What it does |
|---|---|
| [Fowler, *Ubiquitous Language*](https://martinfowler.com/bliki/UbiquitousLanguage.html) | One language shared by the experts and the developers, tested by talking; it changes as both learn |
| [Microsoft Purview](https://learn.microsoft.com/en-us/purview/unified-catalog-glossary-terms-create-manage) | A term has a definition, an owner, a parent, synonyms and related terms. A repeated name warns and does not block |
| [Lokalise](https://docs.lokalise.com/en/articles/1400629-glossary) | A term has its translations and may be *forbidden*. It suggests; it does not change a translation already written |
| [Google's word list](https://developers.google.com/style/word-list) | Two levels: *don't use* and *use with caution*, each with the word that replaces it (read in part) |
| [Vale](https://docs.vale.sh/checks/substitution) | Replaces one word with another by rule, on every text, with exceptions |
| [FormatJS](https://formatjs.github.io/docs/tooling/linter) · [i18next](https://github.com/i18next/i18next-cli) | The first finds text written in the code; the second, what is missing per language |

**They agree on** one preferred name, with the others listed beside it. **Two levels** of a name to avoid appear in Google and, as
exceptions, in Vale. None writes the product's texts in the glossary.

## Business rules

| Source | What it says |
|---|---|
| [Business Rules Manifesto](https://www.businessrulesgroup.org/brmanifesto.htm) | Rules are built on terms, are kept apart from the process, live in one body, and are not the same as how they are enforced. An exception is another rule |
| [SBVR, of the OMG, as Wikipedia tells it](https://en.wikipedia.org/wiki/Semantics_of_Business_Vocabulary_and_Business_Rules) | Two kinds: a structural one always holds; an operative one obliges, and may not be met |
| [Eclipse SW360's template](https://eclipse.dev/sw360/docs/businessrules/br-template/) | ID, title, kind, state, the sentence, its purpose, its terms, who it applies to, examples and where it is built |

**They agree on** the two kinds. What happens when a rule is broken is this framework's own field: the Manifesto only says it is handled apart.

## Proof on a real product [#proof]

Run on 2026-12-20 over a copy of one product's definition and its texts.

| Looked for | Found |
|---|---|
| Texts missing in one of its two languages | None of 3,886 |
| Terms with no label in the second language | None of 271 |
| Old names that still appear in the texts | 17 of 51. Some are left behind; others are plain words used in another sense |
| Its own rules that say, in a field, what happens when they are broken | None of 9 |

## Not read

Wiegers' catalog of rules (the page did not open), the SBVR standard itself, and the Business Rules Community's glossary.
