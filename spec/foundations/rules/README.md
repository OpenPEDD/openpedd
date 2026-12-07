---
title: Rules
description: How rules are written
owner: Kevin
version: "1.17"
updated: "2026-12-07"
---

A rule is something **every module, stage or document follows**. A rule of a single module lives in
its PRD; a rule about an entity's states lives in the entity.

| File | Rules | About |
|---|---|---|
| [writing.md](writing.md) | `RULE-01` to `RULE-09`, `RULE-27`, `RULE-29`, `RULE-31` | How every document is written, linked, and modeled as the industry does |
| [cycle.md](cycle.md) | `RULE-10` to `RULE-26`, `RULE-28` | How every stage works, how agents talk to people, and how they back a claim |
| [definition.md](definition.md) | `RULE-30`, `RULE-54` to `RULE-57` | In what order a product is defined, and how its modules are cut from its screens |
| [interface.md](interface.md) | `RULE-32` to `RULE-35` | What every stage that designs, builds or reviews a screen follows: states, the system, writes, motion |
| [interaction.md](interaction.md) | `RULE-36` to `RULE-41` | How a screen edits in place, saves, keeps its state in the URL, validates a form, moves focus, and handles a conflict |
| [gestures.md](gestures.md) | `RULE-42` to `RULE-45` | How a gesture repeats a visible control, follows the finger, commits or springs back, undoes, and which gestures a product may use |
| [mobile.md](mobile.md) | `RULE-46`, `RULE-47` | How a phone screen puts what is done under the thumb, and fits the phone's frame: safe areas, heights, the keyboard, the installed app |
| [stability.md](stability.md) | `RULE-48`, `RULE-49` | How a screen holds its size and place while it loads, decides its frame before the first paint, and answers a tap at once |
| [fidelity.md](fidelity.md) | `RULE-50` | How an approved style reaches every screen, proven against its design |
| [navigation.md](navigation.md) | `RULE-51` to `RULE-53`, `RULE-58` | When something is a screen and when a drawer over one, how a drawer keeps its address and what was typed, how navigating moves, and where the account and the settings live |

In a product's spec, this is also where its cross-module **business rules** go: *"a trial falls to
the free plan, it does not switch off"* applies to billing, the app and the emails at once.

## How a rule is written

```markdown
## RULE-nn · <the rule, as a sentence> [#rule-nn]

<What it requires, in a few lines.> **<Why, in one bold sentence.>**
```

| Rule | Why |
|---|---|
| The heading is the rule itself, not its topic | It can be followed from the index alone |
| One rule, one heading, one anchor | Other documents link to it |
| A rule says what to do; an example table only when the rule is easy to misread | [`RULE-07`](writing.md#rule-07) |
| Budget: 2,000 tokens per file; a new file by subject beyond it | [`RULE-04`](writing.md#rule-04) |
