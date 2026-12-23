---
title: Requests
description: ARCH-21 · A request is kept outside the repo until it is taken; then it brings its developments. How each is numbered, edited, renamed and dropped
owner: Kevin
version: "2.0"
updated: "2026-12-22"
---

# ARCH-21 · Requests [#a-request]

A **request** ([`ENT-25`](../domain/request.md)) and a **development** ([`ENT-06`](../domain/change.md)) are two things
([`DEC-77`](../../decisions/DEC-77-requests-apart.md)). Ten requests in `draft` leave no branch in the repo.

| | Request | Development |
|---|---|---|
| Holds | What someone asks for, in their words | What changes in the spec and the code |
| Lives in | OpenPEDD Cloud; without it, an issue of the tracker | A branch of the repo |
| Worked by | Whoever asks, with the guided conversation ([`ARCH-18`](definition.md)) | The stages |
| Changes the spec | Never. It may say which modules it touches | Yes: `specify` says what |

## A request that is ready [#ready]

It is confirmed only when it answers five things ([`DEC-61`](../../decisions/DEC-61-requests-ideas-interview.md)). One that lacks any stays, or
goes back to, `draft`, with the question that is missing.

| It says | For example |
|---|---|
| **Who needs it** | The receptionist |
| **A real case** | *"Yesterday a patient came on the wrong day"* |
| **What happens today** | She looks for it in a spreadsheet and calls |
| **What data it uses** | The appointment, the patient's phone |
| **What result is expected** | The patient gets a reminder the day before |

What is only a wish is an idea, not a request: it goes to [`open/ideas.md`](../../open/README.md#ideas).

## Beside the others [#beside]

The conversation reads the other open requests and the developments not built yet, and **proposes**, with its reason. Whoever asks decides.

| Finds | Proposes | For example |
|---|---|---|
| It asks for what another already does | Not to ask for it again, and shows the other | A reminder, already in progress |
| Two results that serve apart | Two requests | A reminder, and a list of who did not come |
| The same people, data and screen as another | To join it | The reminder also by email |
| Nothing of that | To leave it apart | — |

## Agreed: what it brings [#agreed]

| It brings | When |
|---|---|
| One development | The usual |
| Several, each with its kind and its order | Parts that can be delivered apart ([`ARCH-35`](development.md)) |
| None: it joins one that exists | **Until its `build` starts.** What was already designed goes back to `specify` and `design` for the new part, and its size is counted again |

Each new development gets its branch then, with `changes/<DEV>/definition.md`: the request's items and summary, **copied once**, `status: agreed` with who
and when, and `origin` naming the request. From there the file is the one that counts, and the request points to it. `pedd branch` and OpenPEDD Cloud cut it the same way.

## Numbering [#numbering]

| Step | Does |
|---|---|
| 1 | Takes the highest `DEV-nnn`, or `CHG-nnn` of before, found in the base's `changes/` and `changes/archive/`, and in the `changes/` folder of every change branch on the remote |
| 2 | Adds one, and creates the branch with `changes/<DEV>/definition.md` |
| 3 | If the branch name exists, or the same folder shows up on another branch at the next read, it is a clash: the next number is tried, up to three times |

Both prefixes share one count: the next one after `CHG-065` is `DEV` number 066 ([`DEC-60`](../../decisions/DEC-60-names-and-code.md)). The count is `nextChangeId` of the reader ([`ARCH-20`](reader.md)). **A change is known by its folder
`changes/<DEV>/`**, so a rename loses nothing.

## Requests with a branch from before [#before]

One made before `DEC-77` has its branch since it was asked for, and `status: draft` or `confirmed` in its definition. **It ends as it began**:
`pedd` and the reader still read both.

| `status` | Is |
|---|---|
| `draft` | Being defined |
| `confirmed` | It [is ready](#ready) and the client confirmed the summary |
| `agreed` | The builder took it, with who and when. Every new one starts here. Developments are taken in the order of `agreed.at` |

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

| It is dropped | What happens |
|---|---|
| **While it is a request** | It is `withdrawn` or `declined`. The repo never knew of it |
| **A development, before its definition is approved** | The branch is deleted and the change is `dropped`. No issue or task exists yet, so there is nothing to undo |
| **After it** | It is retired through a change: its requirements removed from the spec on that change's branch and listed in its pull request's `Spec` section, its issue closed and its open tasks `canceled`; the change is `retired` ([`ENT-06`](../domain/change.md)), so git says why |

## Decisions

| # | Decision | Discarded, and why | Status | Date |
|---|---|---|---|---|
| 1 | The highest ID plus one, retried on a clash | One numberer (the Cloud): a repo without it could not number | accepted | 2026-11-20 |
| 2 | Known by its folder, not its branch name | By name: the rename at approval would lose it | accepted | 2026-11-20 |
| 3 | The key added by `specify` when the definition is approved | At request time: an issue for work nobody agreed to, and only `specify` creates issues ([`ARCH-15`](tracker.md)) | accepted | 2026-11-20 |
| 4 | A definition taken is `agreed` | `accepted`: already the requirement's status once merged ([`DEC-27`](../../decisions/DEC-27-request-agreed.md)) | accepted | 2026-11-20 |
