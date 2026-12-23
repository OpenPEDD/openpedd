---
title: Brand
description: An item of Product · how the product is recognized, and how it speaks
owner: Kevin
version: "1.2"
updated: "2026-12-22"
---

# Brand

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | How the product is recognized, and how it speaks |
| **Its elements** | The promise, the name, the logo, the chosen colors and type, and the voice |
| **Needs first** | [Goal](goal.md) |
| **Opens** | From the goal and any brand the business already has. It may be left for later on purpose, marked `pending` ([`DEC-52`](../../../decisions/DEC-52-brand-before-prds.md)) |
| **Done when** | The client picked a direction, or marked it `pending` with a reason |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | How it is recognized and how it speaks. Decided by: the client | `answered` |
| Source | [Goal](goal.md), and the client | `answered` |
| Transformation | From the goal: its promise and three to five traits. The client compares the same message written three ways and picks one, which sets the tone on NN/g's four dimensions. What the business already has is read and kept | `answered` |
| Standard | [The form](#the-form): name, logo, colors, type and tone, with two example sentences; or `pending`, with its reason ([`DEC-52`](../../../decisions/DEC-52-brand-before-prds.md)) | `answered` |
| View | [The brand card](#the-view) | `answered` |
| Freshness | The business changes its brand, or a new product of it arrives. `specify` asks again; `verify` checks the screens with `brand-check` | `answered` |

Decided by Kevin ([`DEC-66`](../../../decisions/DEC-66-six-items.md)).

## The form [#the-form]

The [Brand Guidelines](../../brand/README.md) hold all of it; this item asks for what a screen needs, and takes the rest when the client has it.

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| Name | Read · Asked | How is it written? | The texts |
| Logo | Read · Asked | Do you have a logo, in which versions? | The screens |
| Colors | Read · Proposed | Which colors are yours? | The [Design System](design-system.md) |
| Type | Read · Proposed | — Its families and licenses | The Design System |
| Tone | Asked | Which of these three says it as you would? | `Voice & Tone` |
| Two example sentences | Proposed, confirmed | — A greeting and an error, in that tone | Every text written later |

**Picking the tone:** one message, such as an error, written three ways that vary on [NN/g's four dimensions](https://www.nngroup.com/articles/tone-of-voice-dimensions/) (humor, formality, respect, enthusiasm). Choosing among examples is easier than describing.

## What is checked [#checks]

| Found | By |
|---|---|
| A field missing, and not `pending` | `pedd check`, `complete`: a warning ([`DEC-76`](../../../decisions/DEC-76-compared-by-item.md)) |
| A color or a font on screen that the brand does not hold | `brand-check`, today |

## The view [#the-view]

A card with its real look: the logo on its backgrounds, the colors, the type, and the two sentences. The Cloud's brand view is the start.
