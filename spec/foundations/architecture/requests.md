---
title: A request's branch
description: ARCH-21 · When a request is ready, and how a request's change branch is numbered, cut, edited once agreed, renamed at approval and dropped
owner: Kevin
version: "1.3"
updated: "2026-12-20"
---

# ARCH-21 · A request's branch [#a-request]

**When a client asks for something, the change branch is cut from the base at once**, holding only
`changes/<DEV>/definition.md`: what the client said, and the minimum map as it fills
([`ARCH-18`](definition.md)). It is the input of `specify`, which writes the PRD or its edit on the same
branch ([`DEC-23`](../../decisions/DEC-23-request-is-a-change.md)). `pedd branch` and OpenPEDD Cloud cut
it the same way.

## A request that is ready [#ready]

The builder takes a request only when it answers five things ([`DEC-61`](../../decisions/DEC-61-requests-ideas-interview.md)). One
that lacks any goes back to whoever asked, with the question that is missing, and stays `draft`.

| It says | For example |
|---|---|
| **Who needs it** | The receptionist |
| **A real case** | *"Yesterday a patient came on the wrong day"* |
| **What happens today** | She looks for it in a spreadsheet and calls |
| **What data it uses** | The appointment, the patient's phone |
| **What result is expected** | The patient gets a reminder the day before |

What is only a wish is an idea, not a request: it goes to [`open/ideas.md`](../../open/README.md#ideas).

## Numbering [#numbering]

A request gets its ID when its branch is cut, possibly with other requests open and nothing on the base yet.

| Step | Does |
|---|---|
| 1 | Takes the highest `DEV-nnn`, or `CHG-nnn` of before, found in the base's `changes/` and `changes/archive/`, and in the `changes/` folder of every change branch on the remote |
| 2 | Adds one, and creates the branch with `changes/<DEV>/definition.md` |
| 3 | If the branch name exists, or the same folder shows up on another branch at the next read, it is a clash: the next number is tried, up to three times |

Both prefixes share one count: the next one after `CHG-065` is `DEV` number 066 ([`DEC-60`](../../decisions/DEC-60-names-and-code.md)). The count is `nextChangeId` of the reader ([`ARCH-20`](reader.md)). **A change is known by its folder
`changes/<DEV>/`**, so a rename loses nothing.

## The definition's status

The frontmatter of `definition.md` says where the request is ([`ARCH-18`](definition.md#the-file)):

| `status` | Is | The client can |
|---|---|---|
| `draft` | Being defined | Write to it; each change is a commit on the branch |
| `confirmed` | It [is ready](#ready) and the client confirmed the summary | Still edit it; the builder sees the diff from what they last read |
| `agreed` | The builder took it, with who and when. Requests are taken in the order they were agreed, at `agreed.at` | Propose an edit, through an edit branch (below) |

## An edit once agreed [#edit-branch]

An agreed definition is changed only through a pull request the builder merges.

| Branch | Cut from | Holds | Merges into |
|---|---|---|---|
| **Edit branch**: `edit/DEV-nnn-1` | The change branch | One edit to `definition.md` | The change branch, when the builder merges its PR |

`pedd branch` cuts it, numbering edits per change; the branch check allows it ([`ARCH-06`](branches.md#creating-a-branch)).
Until where an edit is accepted is the product's call: OpenPEDD Cloud closes it at `designed`.

## Renamed at approval

The branch is `feat/` while the track is unknown. **When a person approves the definition on the pull request, `specify` renames it once**: the
prefix of the computed track, and, when the tracker links a branch by its issue key (Linear,
[`MKT-05`](../market/trackers.md)), the parent issue's key: `feat/rec-412-automations`. The rename is
the new name pushed and the old one deleted, and the pull request retargeted to it.

## Dropped

| The request is dropped | What happens |
|---|---|
| **Before its definition is approved** | The branch is deleted and the change is `dropped`. No issue or task exists yet, so there is nothing to undo |
| **After it** | It is retired through a change: its requirements removed from the spec on that change's branch and listed in its pull request's `Spec` section, its issue closed and its open tasks `canceled`; the change is `retired` ([`ENT-06`](../domain/change.md)), so git says why |

A branch holding only a definition blocks nothing.

## Decisions

| # | Decision | Discarded, and why | Status | Date |
|---|---|---|---|---|
| 1 | The highest ID plus one, retried on a clash | One numberer (the Cloud): a repo without it could not number | accepted | 2026-11-20 |
| 2 | Known by its folder, not its branch name | By name: the rename at approval would lose it | accepted | 2026-11-20 |
| 3 | The key added by `specify` when the definition is approved | At request time: an issue for work nobody agreed to, and only `specify` creates issues ([`ARCH-15`](tracker.md)) | accepted | 2026-11-20 |
| 4 | The request's third status is `agreed` | `accepted`: already the requirement's status once merged ([`DEC-27`](../../decisions/DEC-27-request-agreed.md)) | accepted | 2026-11-20 |
