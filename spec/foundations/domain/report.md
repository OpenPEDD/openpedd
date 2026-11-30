---
title: Report
description: ENT-08 · What a person reads to decide on deltas
owner: Kevin
version: "1.4"
updated: "2026-11-30"
---

# ENT-08 · Report

A report gathers deltas so that a person can decide on them **without reading code, pull requests or
conversations**. If deciding needs any of those, the report is badly built.

| Report | Written by | Holds | Read at | Budget |
|---|---|---|---|---|
| `Delta Report` | `architect` · `design`, on close | Each delta with its reason, alternative and impact | `architecture-merge` · `design-merge` | 2,000 tokens |
| `Acceptance Report` | `verify`, on close | **The whole delegated block**: each `FR` with its `AC`, test and screenshot; assumptions and deviations, heaviest first ([`ARCH-23`](../architecture/weight.md)); open findings; impact | `acceptance-merge` | 3,000 tokens, without screenshots |
| `Audit Report` | `design`, through `/design-audit` | Each interface finding, grouped by cause and heaviest first ([`ARCH-14`](../architecture/review-lenses.md#interface-findings)); the `fix` change each cause proposes; the facts it could not get, as `Q`s; which checks ran; the visual debt in numbers, as an appendix | When the person picks which changes to create | 3,000 tokens, without screenshots or the appendix |

A report decides, it does not narrate: each delta comes with what has to be decided, not the story of
how it got there. **Every item is shown as it is written, with its ID only in parentheses**
([`RULE-20`](../rules/cycle.md#rule-20)): the person reads the requirement, not `FR-VEW-01`. Reports
live in `changes/<CHG>/reports/`.
