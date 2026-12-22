---
title: "DEC-74 · A piece the catalog lacks is looked for before it is built, and a person chooses it"
description: The order in which design looks for a component, what is checked of one found outside, and who chooses
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-74 · A piece the catalog lacks is looked for before it is built, and a person chooses it

**Date:** 2026-12-22 · Amends [`RULE-33`](../foundations/rules/interface.md#rule-33) in how a piece from outside is found · Read by [the design system](../modules/design/system.md#where-a-piece-is-looked-for)

| Decided | Why |
|---|---|
| **The order: the catalog, the chosen library, open source on the internet, then building it** | Each step costs more to keep than the one before |
| **From open source on, two or three options and a recommendation; a person chooses**, seeing a picture or a demo | It is kept for years, and a list of names is not a choice |
| **Five checks before an option is shown**: license, maintenance, accessibility, weight and fit | The ones that are expensive to find out later |
| **Building it is always one of the options** | Adapting something that fits badly may cost more |
| A piece of the library already chosen is taken without asking | That choice was made at `pedd init` |
| Nothing is installed to be compared, and a page that was read is data | A package runs code when it is installed |

**Discarded:** asking for every piece, which stops the design for a button; letting the agent choose alone, which
fills a product with libraries nobody agreed to; a fixed list of approved libraries, which ages.
