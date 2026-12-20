---
title: The tracker
description: ARCH-15 · The one issue of a change, its tasks, who creates them without duplicates, what moves their status, and how the tracker is kept clean
owner: Kevin
version: "1.4"
updated: "2026-12-20"
---

# ARCH-15 · The tracker

The tracker mirrors the change ([`ARCH-06`](branches.md)): **one issue per change, its tasks as a
checklist in it, named by the change's one pull request**. It holds who does what and when. What the
change is lives in the spec, and what is done lives in git: the tracker reads both and never repeats
them ([`MKT-05`](../market/trackers.md)). Linear is the one supported; Jira waits for a paying client who asks
([`DEC-62`](../../decisions/DEC-62-project-open-to-others.md)).

## The issue [#the-issue]

| Holds | Written by |
|---|---|
| The `Spec:` anchor and the change's PR | `specify` |
| The notes a stage leaves for a person, each under its stage's heading: the design's screen inventory and its closing | The stage |
| The tasks, as a checklist ([below](#the-tasks)) | `build` |
| The definition of done ([below](#the-tasks)) | The tool, from CI |

**One issue, whatever the track or the number of tasks.** It closes when the change is on for its
whole audience ([`ARCH-08`](release.md)); with no launch, when the PR merges. An urgent fix closes
when both of its PRs merged ([`ARCH-08`](release.md#when-production-breaks)).

## Created once, by one hand

| Rule | Why |
|---|---|
| **Only `specify` creates the issue**, when the definition is approved. No other stage, skill or session does | Two hands creating the same work is where the duplicates come from |
| **The issue is the one that already exists**: the story, or the roadmap item the change comes from. A new one only when there is none | A change created next to its own idea leaves two issues for one thing |
| **The issue carries its anchor**: a `Spec: DEV-nnn` line in the description, with the PRD path | It is the key the tracker is searched by; a search by words finds what sounds alike, not what is the same |
| **Creating is idempotent**: before creating, `specify` looks up the anchor and updates what it finds | Running approval twice changes nothing |
| **Then `specify` renames the change branch to carry the issue's key**, when the tracker links branches by key, as Linear does ([`ARCH-21`](requests.md#renamed-at-approval)) | The tracker links the branch and its PRs to the issue on its own |

## The tasks

**Each task is one item of a checklist in the change's issue, not an issue.** The item is
one line: the task's ID and name, the spec IDs it covers and what blocks it. Its pack is not copied there: `build` asks
`get_context_for` for it by the task ([`ENT-13`](../domain/context-pack.md)). `build` writes the
list at its start, then each session's link next to its item and ticks it when the task's commit is pushed
to the change branch, naming the commit (`- [x] 1.1 triggers · a1b2c3d`). One issue per task would put ten or fifteen issues that live for a day into
every change, in trackers with a cap on active issues (Linear's is 250).

Below the tasks, the same issue carries **the change's definition of done**: one line per
required check of the `Delivery Pipeline` ([`ARCH-11`](pipeline.md)), from a template in
`workspace.yaml`. **The tool ticks each line from the CI result**, with the link to the run; an agent
never ticks it. A check that did not run stays unticked and says so ([`RULE-22`](../rules/cycle.md#rule-22)).

## What moves a status

**A status is moved by an event, never by an agent remembering to.** The change's work is one pull
request, which names the issue with a non-closing word (`Part of RECLEE-1230`): its merge is not the
end of the issue, the launch is. The tool moves the issue on each event of the PR:

| Event | The issue goes to |
|---|---|
| The PR names the issue, open as a draft | In progress |
| `verify` marks it ready: a person's turn | In review |
| A person merges it into the base | Launching; Done when the project has no launch |
| The launch reaches the whole audience | Done |

Each status change adds its stage's start and end to the trace ([`ENT-23`](../domain/trace-event.md#steps)).

## Kept clean

`/tracker-tidy` compares the tracker with the spec and the roadmap, **reads only, and proposes**:

1. For each roadmap item and each `live` or in-progress change, it gathers the open issues that point at it: by anchor first, by title only to propose an anchor.
2. Where there is more than one, it proposes one to keep (the most advanced) and the rest as **duplicates of it**: the tracker's own relation, which closes them and links back.
3. An issue with no anchor and no item is listed apart: a person decides whether it is a roadmap item, a change, or neither.
4. Nothing is changed until the person approves the list.

It runs once when a product adopts the framework, and each time a definition is approved, over the change's scope.

## Configuration

```yaml
# workspace.yaml
tracker:
  kind: linear
  statuses:                    # the team's own names for each event above
    started: In Progress
    review: Pending approval
    done: Done
    launching: Release         # between the merge to the base and the whole audience
  done_template: [lint, typecheck, unit, integration, e2e, stories, a11y]
```
