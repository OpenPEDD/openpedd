---
title: Architecture
description: How architecture documents are written
owner: Kevin
version: "1.29"
updated: "2026-12-23"
---

Architecture says **how the product is built and run**. What it is and what it must do live in the
domain and the modules; a technical choice with options is an `ADR` in `decisions/`.

| Document | ID | Holds |
|---|---|---|
| [Overview](overview.md) | `ARCH-01` | The pieces and how they connect |
| [Workspace repos](workspace.md) | `ARCH-03` | One monorepo by default, split repos when a part must be apart, several specs |
| [Skills, agents and tools](agents.md) | `ARCH-04` | What each stage runs with, and the MCP tools |
| [Branches and tasks](branches.md) | `ARCH-06` | The branch of each change and its one pull request, chained or not, how it merges, commit titles and the base's protection |
| [Walkthroughs](walkthroughs.md) | `ARCH-07` | The levels of help inside the product, and how a Walkthrough stays fresh |
| [Release](release.md) | `ARCH-08` | Environments, the PR's preview, deploying and launching, the urgent fix, rollback, retiring |
| [Feature flags](flags.md) | `ARCH-09` | OpenFeature, the flags table, and launching with one change |
| [Testing](testing.md) | `ARCH-10` | Levels, permissions, contracts, languages, AI, measured quality |
| [Pipeline](pipeline.md) | `ARCH-11` | What runs at each moment, selection by the spec, the checks that nothing went unrecorded, cost per change |
| [Running agents](running.md) | `ARCH-12` | Where agents run, the quota guard, keeping their context small |
| [Reviewing a change](review.md) | `ARCH-13` | The layers of review, what blocks, the judges in CI, the person's approval |
| [Review lenses](review-lenses.md) | `ARCH-14` | What each hunter looks at, and the default checklist |
| [Code review](code-review.md) | `ARCH-32` | How the whole code is reviewed, by fixed checks and then by AI, and the report it leaves |
| [The tracker](tracker.md) | `ARCH-15` | The issues of a change, its tasks, what moves their status, keeping it clean |
| [Guided definition](definition.md) | `ARCH-18` | The minimum each scope needs, who answers each item, and the conversation that fills it |
| [Spec reader](reader.md) | `ARCH-20` | The package that reads a spec, shared by the CLI and the Cloud |
| [Requests](requests.md) | `ARCH-21` | A request apart from its developments: when it is ready, what it brings, and how each is numbered, edited, renamed and dropped |
| [Project views](views.md) | `ARCH-22` | How the reader makes the data of every view of a project, and how it is rendered |
| [The map of a definition](definition-map.md) | `ARCH-24` | The 19 items and 2 records a product is defined with, in four parts; the six questions each answers, and where each lives |
| [Measuring screens](screen-checks.md) | `ARCH-25` | How every screen is opened in every state, role, width and theme, measured, compared with the base, and reported as the closing checklist |
| [Reviewing the framework](framework-review.md) | `ARCH-27` | Which piece to keep, improve or remove: the kinds of piece, the rule of each, drills and where the data comes from |
| [Measuring stability and fidelity](stability-checks.md) | `ARCH-28` | How the sweep records every frame of a load and a navigation, region by region, judges what moved, and compares the built screens with their design |
| [Measuring drawers and navigation](navigation-checks.md) | `ARCH-29` | How the sweep opens each drawer from its screen and its address, checks Back, saving, asking and permissions, follows the pages a drawer replaced, and measures how each navigation moves |
| [Derivations](derivations.md) | `ARCH-34` | The named steps that complete each item from others, and the three deliveries of a new project |
| [The definition checklist](checklist.md) | `ARCH-37` | What is left to define in a product or a development, the next step, and when Architecture opens |
| [The definition against the code](comparison.md) | `ARCH-36` | How each item is compared with the code, and where something new is written |
| [The development cycle](development.md) | `ARCH-35` | The kinds of development, how a change propagates, what is left to review, and where two cross |
| [Moving to Drizzle](drizzle.md) | `ARCH-33` | How a product whose tables are in SQL moves them to Drizzle without changing its database, and what stays in SQL |
| [The screen map](screens.md) | `ARCH-30` | Section, screen, module, tabs, permission and where each role lands; the format `pedd check` reads, and how the client approves it |
| [Measuring touch](touch-checks.md) | `ARCH-31` | How the sweep measures a screen with a finger: a phone context, real touch events, each gesture's five cases with motion and under reduced motion, and what only a device shows |
| [Research with people](research.md) | `ARCH-26` | When a change researches with the people who use the product, the method for each question, the size of a study, its record, and what an agent may do in it |

Retired, their IDs never reused ([`RULE-03`](../rules/writing.md#rule-03)): Freshness, Traceability, Sweep, Landing, Code index and Weight ([`DEC-49`](../../decisions/DEC-49-lean-records.md)).

## How an architecture document is written

| Rule | Why |
|---|---|
| One subject per document, titled by what it explains | Two subjects in one file is what goes over budget |
| A diagram at the C4 level that fits: context, container or component | The reader knows how deep it goes |
| Every `NFR` it answers is cited by ID | A search by the ID finds it |
| The area's document ends with its **decisions table**: one row per local decision, with what was discarded, status and date ([decisions](../../decisions/README.md#where-an-architecture-decision-goes)) | The implementing session starts with every decision, and nobody reopens what is closed |
| The reason for a choice is in its `ADR` or its row; the document states what holds | [`RULE-02`](../rules/writing.md#rule-02) |
| Budget: 2,000 tokens | [`RULE-04`](../rules/writing.md#rule-04) |
