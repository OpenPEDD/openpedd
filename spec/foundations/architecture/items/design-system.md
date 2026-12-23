---
title: Design System
description: An item of Product · which pieces every screen is built with
owner: Kevin
version: "1.4"
updated: "2026-12-22"
---

# Design System

An item of **Product** in [the map of a definition](../definition-map.md).

| | |
|---|---|
| **Answers** | Which pieces every screen is built with |
| **Its elements** | The library it starts from, the values taken from the brand, the components with their states, the patterns, and how an amount or a date is written |
| **Needs first** | [Brand](brand.md) |
| **Opens** | Its base from the brand; its own components later, from the [General Requirements](general-requirements.md) and the [Screens and Navigation](screens-and-navigation.md). It grows: each new piece enters the catalog |
| **Done when** | Every piece a screen uses is in the catalog, with a story per state |

## The six answers

Each at its [level](../definition-map.md#levels).

| Question | Answer | Level |
|---|---|---|
| Decision | Which pieces there are. Decided by: the team | `answered` |
| Source | [Brand](brand.md), and the team | `answered` |
| Transformation | The library is asked at `pedd init`, ReUI recommended, or read from the code. Before drawing, `design` lists each screen as the catalog's pieces and sees what already exists ([design](../../../modules/design/prd.md)). A piece needed on a second screen, that changes for the same reason, enters the catalog | `answered` |
| Standard | [The rules](#the-rules). A piece is `stable` with two real uses, a story per state, its docblock and axe green ([`DEC-38`](../../../decisions/DEC-38-design-foundations.md)) | `answered` |
| View | [A link to the catalog](#the-view) | `answered` |
| Freshness | A screen needs a piece the catalog lacks, or two pieces do the same. `design` proposes; `verify` finds the copies | `answered` |

Decided by Kevin ([`DEC-66`](../../../decisions/DEC-66-six-items.md)).

## The rules [#the-rules]

| Rule | Why |
|---|---|
| **A piece enters on its second screen, if it changes there for the same reason**; looking alike is not enough | An agent copies with ease: waiting for a third leaves two copies that drift apart. The usual threshold is [three](https://danmall.com/posts/three-times-is-a-pattern), set for many teams |
| **The catalog holds components and patterns**: a button, a table with filters, a form with its errors. Not whole screens | The published app shows the screens; a copy of each would go stale |
| **A piece the catalog lacks is looked for before it is built**: the chosen library, then open source, then its own; [how](../../../modules/design/system.md#where-a-piece-is-looked-for) | What others maintain is not maintained here; a person chooses, because each one is kept for years |
| **`design` proposes it, a person approves it on merging, and `verify` warns of one that already existed** | `design` looks first, before drawing; `verify` catches what `build` made alike |
| A piece is changed, split or retired as [the catalog](../../../modules/design/system.md#the-catalog) says | Nothing is removed until every use has moved |

## The form [#the-form]

| Field | Filled | What is asked | Serves |
|---|---|---|---|
| The library | Asked · Read | Which library do you use? ReUI recommended | Every screen |
| The catalog's link | Read | — Storybook, published | Whoever builds |
| Its pieces | Read | — From the stories | The view |
| Formats | Read · Asked | — Per language of the [Goal](goal.md): date, time, number, currency and phone, as the locale's CLDR data writes them. Only what differs is asked: *Do you write dates another way?* | Every value a piece shows; the code formats through `Intl` ([`DEC-69`](../../../decisions/DEC-69-one-place-per-datum.md)) |

## What is checked [#checks]

| Found | By |
|---|---|
| A piece with a state that has no story | `scan-pieces`, today |
| Two pieces that do the same | An agent, in `verify` ([`ARCH-36`](../comparison.md#items)) |

## The view [#the-view]

**A link to the catalog**, opened with each person's own access: a client's project is private, and Storybook embeds only a public one ([Storybook](https://storybook.js.org/docs/sharing/embed)). Next to it, the pieces with a missing state.
