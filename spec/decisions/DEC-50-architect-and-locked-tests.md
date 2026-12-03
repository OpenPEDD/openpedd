---
title: "DEC-50 · architect returns when the change has a how to decide; build writes its tests in one session and its code in another"
description: The client defines in specify and the team decides the how in architect, only when the change needs it; the agent that writes the code never grades its own tests
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# DEC-50 · architect returns when the change has a how to decide; build writes its tests in one session and its code in another

**Supersedes:** part of [`DEC-48`](DEC-48-lean-cycle.md) · **Date:** 2026-12-03

| Was ([`DEC-48`](DEC-48-lean-cycle.md)) | Now | Why |
|---|---|---|
| `architect` inside `specify`, as an `ADR` when a choice came up | [`architect`](../modules/architect/prd.md), its own stage after `specify`, **only when the change meets one of its tests**: an outside service, anything asynchronous, auth between systems, a failure halfway, a new entity or a schema change, a `NFR` tighter than `Quality Standards`. A person of the team approves it on the PR; the client is not asked | `specify` is a conversation with the client, in their words. The how is the team's: mixed in, the client is asked what they cannot answer, or the how is skipped |
| — | `architect` proposes a sequence where a flow meets the [sequence tests](../foundations/architecture/definition-map.md#when-a-diagram-is-drawn) and draws it with the person; `pedd check` warns on a flow that names an outside service or something asynchronous and has none | A diagram is drawn where it pays, and the one who knows when is asked |
| The plan and the code in one session of `build` | [`build`](../modules/build/prd.md) in two steps, each its own session: **`build·tests`** writes the red tests from the criteria and `pedd lock` locks them in `tests.lock`; **`build·code`** makes them pass and cannot change them: `pedd check` fails on a locked test that changed | The agent that writes the code does not grade its own exam |
| — | A locked test that is wrong is a `deviation`: the test and its line in `tests.lock` change together, listed in the PR's `Spec` section ([`RULE-10`](../foundations/rules/cycle.md#rule-10)), and a person approves it at the merge | Changing a test is allowed; changing it unseen is not |
| — | `verify` reads whether each test proves its criterion, in the `Spec` lens ([`ARCH-14`](../foundations/architecture/review-lenses.md#the-default-items)) | A test that passes on anything is caught before the merge |

**A stage is a moment a person decides; a step is a session with its own context pack.** Fewer stages
never means fewer sessions: each step starts clean, with only what it needs
([`ARCH-12`](../foundations/architecture/running.md#keeping-the-context-small)).

`pedd lock` joins the commands that stay ([`DEC-49`](DEC-49-lean-records.md)).
