---
title: Request
description: ENT-25 · What someone asks for, before it is work - it changes nothing of the spec and has no branch
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# ENT-25 · Request

A request is **what someone asks for**, in their words: who needs it, what, why, and a real case. It comes before the
cycle and changes nothing of the spec. Once the team takes it, it brings a development ([`ENT-06`](change.md)), and from there its
progress is read ([`DEC-77`](../../decisions/DEC-77-requests-apart.md)).

**Kind:** strong · **Key:** the number of the place it lives in: OpenPEDD Cloud, or an issue of the tracker.

## Fields

| Field | Type | What it holds |
|---|---|---|
| `who` | text | Who needs it |
| `case` | text | A real case |
| `today` | text | What happens today |
| `data` | text | What data it uses |
| `result` | text | What result is expected |
| `items` · `summary` | text | What was said, item by item, and its summary ([`ARCH-18`](../architecture/definition.md)) |
| `reason` | text | Why it was rejected; when it repeats another, that one |
| `developments` | `ENT-06[]` | The developments it brought or joined, once accepted |

## States

| State | Means |
|---|---|
| `draft` | Whoever asks is still defining it |
| `sent` | They confirmed it, and it waits for an answer |
| `accepted` | The team takes it. The request ends here and the cycle starts |
| `rejected` | It will not be done, with its reason |
| `withdrawn` | Whoever asked took it back |

## Transitions

| From | To | When |
|---|---|---|
| `draft` | `sent` | Whoever asks confirms its summary, and [it is ready](../architecture/requests.md#ready) |
| `sent` | `draft` | An answer is missing: it goes back with the question |
| `sent` | `accepted` | The team takes it |
| `sent` | `rejected` | The team says no, with a reason |
| `draft` | `withdrawn` | Whoever asked takes it back |
| `sent` | `withdrawn` | Whoever asked takes it back |

What happens once it is accepted is its development's: an edit, a cancellation, the merge.
