---
title: "DEC-57 · A definition is 18 items in four parts, and 2 records"
description: The fourteen levels give way to 18 items in Business, Domain, Product and Architecture, and 2 dated records; each item answers six questions, each answer has a level, and six criteria say what an item is
owner: Kevin
version: "1.0"
updated: "2026-12-17"
---

# DEC-57 · A definition is 18 items in four parts, and 2 records

**Date:** 2026-12-17 · Replaces the fourteen levels the [map of a definition](../foundations/architecture/definition-map.md) had

| Decided | Why |
|---|---|
| **A definition is 18 items in four parts, Business, Domain, Product and Architecture, and 2 records**, in [`ARCH-24`](../foundations/architecture/definition-map.md) | Four lists said what a project holds: the fourteen levels, the minimum to define ([`ARCH-18`](../foundations/architecture/definition.md)), the client's stages ([`DEC-31`](DEC-31-client-stages.md)) and the items of a project's map. Completeness counted differently in each. One list now, and the others come from it |
| **A record is dated and never changes**: the *Initial Assessment* and the *Seed Data* | Nothing makes them stale, so they cannot answer *Freshness*; they hold a moment, to compare against or to load once. Each may not apply, said with its reason |
| ***Brand* and *Design System* are two items**; so are ***Permissions*, in Product, and *Authentication*, in Architecture** | Each pair has its own decision, its own elements and its own confirmer, and is settled at another moment. Who may do what would hold with another technology; how one gets in would not |
| **Every item answers six questions**: *Decision*, *Source*, *Transformation*, *Standard*, *View* and *Freshness*; **every answer has a level**, from 0 to 3 | An item nobody decides with is not needed, and a stale one leads to a bad decision even when well written. A level says how far each answer can be trusted, and a check can count it |
| **Something is an item when it meets six criteria**; otherwise it is part of another, a field, a view, an element or a record | Without a test, each project would add or merge items its own way |
| **Formal names, in English with their Spanish pair**, in the [glossary](../foundations/glossary.md#the-definition). *Integrations* is the same word in both | The names reach the framework, the Cloud and the client's screens; one name per thing ([`RULE-05`](../foundations/rules/writing.md#rule-05)). *System* stays until a name that is not the part's is chosen |
| **Nothing moves yet**: each item says where it lives today | Where each piece of data should live is its own decision; until then, an old project still reads |
