---
title: publish
description: Optional · Prepares what outside people read when a change merges, and publishes it at launch
owner: Kevin
version: "1.3"
updated: "2026-12-03"
status: draft
---

# Optional · `publish`

**Mode:** delegated · **Person:** the launch · **On:** in `workspace.yaml`, once the product has outside users ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md))

## What it is

What outside people read, in two moments ([`ARCH-08`](../../foundations/architecture/release.md)). When
a change merges, the spec already says what was built (it was edited on the change branch), and what
people read is **prepared** from it. At launch, when the feature actually reaches customers, it is
**published**. Only what the project declares in `workspace.yaml` is generated: help, API Reference,
MCP, Walkthroughs, Release Notes ([`DEC-49`](../../decisions/DEC-49-lean-records.md)).

## Inputs

| What | From |
|---|---|
| The merged spec, and the pull request's `Spec` section | The merge after `verify` |
| The whole change | Its pull request and `changes/<CHG>/` |

## Context pack

Per artifact: for the API Reference, the contracts in scope; for the Help Center, the `FR`s, mockups,
`Glossary` and `Voice & Tone`; for the Release Notes, the pull request's description; for a Walkthrough, the draft from `verify`. Budget: **12,000 tokens per
artifact**.

## Procedure

**Prepare**, after the merge, on the base:

1. **API Reference**: generated from the contracts (OpenAPI and the MCP schema). Mechanical: no writing.
2. **Help Center**: writes or updates the articles for the `FR`s the user sees, with the right Diátaxis type (how-to for a task, reference for a screen), glossary copy and the screenshots from `verify`. Each article carries its `sources`: the IDs it explains.
3. **Walkthrough**: finishes the draft from `verify` ([`ARCH-07`](../../foundations/architecture/walkthroughs.md)).
4. **Release Notes**: one entry for the product's users, about what changed for them, with its links: article, Walkthrough, requests it solves; and, internally, the change, its PRs and its deploy.
What people read stays `status: prepared`, unlisted, one per locale.

**Launch**, on a person's action (through the flag provider, or the Cloud), on the `public` environment with a successful deploy:

5. **Turns the feature on** per the rollout plan: the flag, if it has one ([`ARCH-09`](../../foundations/architecture/flags.md)).
6. **Publishes** what was prepared, at the moment the flag says. A partial rollout publishes nothing.
7. **Closes**: PRD and requirements to `live`, the issue to done in the tracker. A failed deploy holds everything.

## Outputs

| What | Status |
|---|---|
| API Reference | Generated from the merged contracts |
| Help Center | Prepared, then published at launch |
| Walkthrough | Prepared, then published at launch |
| Release Notes | Published at launch |
| PRD and requirements | `live` |
| The tracker task | Done |

## Judge

No agent judge ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)). The `Delivery Pipeline` checks it:

| Checks | Passes when |
|---|---|
| Help Center copy from the glossary; API examples match the contracts; every `screen` and `target` of a Walkthrough exists; every Release Note has its links | All green |

## Keep in mind

- **The Help Center is generated once, here**, from the merged spec.
- **Nothing is announced before it reaches someone**: the base can hold accepted work for days ([`DEC-15`](../../decisions/DEC-15-launch.md)).
- **A new article** is reviewed by a person the first time; changes to existing articles ship on their own when the checks pass ([`DEC-05`](../../decisions/DEC-05-help-review.md)).
- **Release Notes are not the history.** `git log` says what changed in the spec; the Release Notes, what changed for the user.
- **Turning a feature on for customers is outward-facing**: the person who merged authorized it, and it follows the pipeline's rollout plan, never the agent's decision.

## Skills, agents and tools

| Kind | Name | For | Reads | Leaves |
|---|---|---|---|---|
| Skill | `/publish` | The whole stage | The merged spec; the pull request | Everything people read, prepared; at launch, published |
| Skill | `/publish-api` | The API Reference | The contracts | The API Reference, generated |
| Skill | `/publish-help` | The Help Center | The `FR`s the user sees; the glossary; `verify`'s screenshots | The Help Center articles, each with its `sources` |
| Skill | `/publish-notes` | The Release Notes | The change, its PRs and its deploy | One Release Notes entry, with its links |
| Skill | `/publish-walkthrough` | The Walkthroughs | The Walkthrough draft from `verify` | The Walkthrough, with its `sources` |
| MCP | `get_doc` · `list_ids` · the tracker's MCP | Generate and close | — | — |

## Per track

| Track | What changes |
|---|---|
| `full` | Everything, on the scope |
| `fix` | Release Notes, if the user notices |
| `chore` | Does not run |

## Sources

Living Documentation · docs as code · Diátaxis · OpenAPI · Keep a Changelog · OpenSpec (archive) ·
Reclee Spec (closing phase).
