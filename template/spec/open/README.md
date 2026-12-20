---
title: Open
description: How questions, ideas and the roadmap are written
owner: <owner>
version: "1.5"
updated: "2026-12-20"
source: spec/open/README.md@1.8
---

Nothing here governs ([`ENT-19`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/open-item.md)). An agent never reads it as a
rule, and it never moves into the body of the spec except through a decision or a change.

| File | Holds | Format |
|---|---|---|
| [questions.md](questions.md) | What is to be decided | A table: ID, the question as a question, the proposal, what it blocks |
| [ideas.md](ideas.md) | What someone would like, the client included | [Below](#ideas) |
| [roadmap.md](roadmap.md) | What comes next, in order | A table: step, what it leaves |
| [backlog.md](backlog.md) | What was agreed and is not written yet | Tables by subject |

## Rules

| Rule | Why |
|---|---|
| A question is written as a question, with a proposal if there is one | It can be answered by reading it once |
| A question closes only with a `DEC` that names it, and leaves this table | [`RULE-08`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-08) |
| A blocking question says what it blocks | The stage that needs it does not pass its judge until it closes |
| An idea that becomes work becomes a change; it leaves this file | Nothing lives in two places |

## Ideas [#ideas]

A client keeps here what they would like to do one day; so does the team. One bullet each:
*what, in their words* · who · date.

| Rule | Why |
|---|---|
| An idea is not sized, ordered or promised | It is not a request |
| It becomes a request when whoever had it asks for it, with [its five answers](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/requests.md#ready) | The client decides what is worked on, and the idea leaves this file |
| It is deleted when they no longer want it | The list stays short enough to read |

## The roadmap [#the-roadmap]

Each step is a change, or a group of changes, in the order they land.

| Rule | Why |
|---|---|
| **A product with screens answers its brand before any PRD**: extracted from what it has, made in the branding change (`/brand`: a brief, two or three directions, the client picks, the logo, color, type and icons in `packages/brand` and the `Brand Guidelines`; then `/design-brand`: tokens, the first components, `DESIGN.md` and the voice), or `pending` on purpose ([`DEC-52`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-52-brand-before-prds.md)) | `design` requires it; `pending`, each screen says it is on the default theme |
| A product mapped as a business takes its first steps from the *Processes* of its `Business Map`: the modules, in its order ([map](https://github.com/openpedd/openpedd/blob/main/spec/modules/map/prd.md#business-mode)) | The order was approved by the client with the map |
| The roadmap holds the later modules too; **each PRD is written when its module is next**, not all at the start ([`RULE-30`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/definition.md#rule-30)) | The foundations hold the whole road; a PRD written early is written without its answers |
