---
title: "DEC-66 · General Requirements, Brand, Design System, Modules, Screens and PRD are answered: proposed values, examples to pick from, and a piece reused on its second screen"
description: How the six items of the product's definition left are filled, checked and shown
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-66 · General Requirements, Brand, Design System, Modules, Screens and PRD are answered

**Date:** 2026-12-20 · Answers six items of the definition map

| Decided | Why |
|---|---|
| **The six items of [`ARCH-24`](../foundations/architecture/definition-map.md) left are answered**: Decision, Source, Transformation, Standard, View and Freshness, each with its form, its checks and its view | They were the last without them |
| **[General Requirements](../foundations/architecture/items/general-requirements.md): we propose values, the client changes what it needs, asked through situations** | Nobody answers *what latency do you want*; anyone answers *if it stops on a Tuesday, what happens* |
| **[Brand](../foundations/architecture/items/brand.md): name, logo, colors, type and tone with two example sentences, or `pending` with its reason; the tone picked among three versions of one message** | It is what a screen needs; choosing is easier than describing |
| **[Design System](../foundations/architecture/items/design-system.md): a piece enters on its second screen when it changes for the same reason; the catalog holds components and patterns; `design` proposes, a person approves, `verify` warns of copies; the Cloud links to it** | An agent copies with ease; the screens are seen in the app; Storybook embeds only a public project |
| **[Modules](../foundations/architecture/items/modules.md): each entity has one owner, and a usual change touches one module, tried with three real changes** | The cut is right when changes stay inside it |
| **[Screens](../foundations/architecture/items/screens-and-navigation.md): a screen of its own when it is looked for alone, has its own states, or other roles see it; each says what each role opens it for and where from**, in [`ARCH-30`](../foundations/architecture/screens.md) | The rest goes inside another screen |
| **[PRD](../foundations/architecture/items/prd.md): its notes live in the same file while `draft` and leave on approval; each requirement is `now` or `later`; notices and AI use are always asked, written only when they apply** | One file to read; what is not built now is not proved now |

| Option | Discarded, and why |
|---|---|
| Asking the client for numbers | They do not have them, and would make them up |
| Reusing on the third screen | Set for teams; an agent makes the copies first |
| A separate file for a PRD's notes | Two files on one thing drift |
