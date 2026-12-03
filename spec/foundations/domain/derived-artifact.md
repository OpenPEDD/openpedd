---
title: Derived Artifact
description: ENT-15 · Anything produced from the spec
owner: Kevin
version: "1.5"
updated: "2026-12-03"
---

# ENT-15 · Derived Artifact

A derived artifact is anything produced **from** the spec. It never governs: when it disagrees with
the spec, the spec wins, and the disagreement is either an edit to the spec, listed in the pull request's `Spec` section ([`RULE-10`](../rules/cycle.md#rule-10)), or a bug.

| Artifact | Produced by | Comes from | Lives in |
|---|---|---|---|
| Mockup | `design` | `FR` | The code repo, built on the change branch with the real components |
| Test | `build`, red before the code | `AC` · contract | The code repo, named with the criterion's ID |
| Code | `build` | `FR` · `NFR` | The code repo |
| Task | `build`, at its start | `FR` · `NFR` | The tracker, an item of the change issue's checklist |
| API Reference | `publish` (optional) | Contracts | `apps/docs` ([`ARCH-03`](../architecture/workspace.md)) |
| Help Center article | `publish` (optional) | `FR` | `apps/help` |
| Walkthrough (optional) | `verify` drafts it, `publish` publishes it | `FR` | `apps/help` |
| Release Notes entry | `publish` (optional) | The change | `apps/help`, or an adapter |

**Each criterion has a test named with its ID**, and `pedd check` fails on one with none: the test is
what fails when the definition and the code part ([`DEC-49`](../../decisions/DEC-49-lean-records.md)).
