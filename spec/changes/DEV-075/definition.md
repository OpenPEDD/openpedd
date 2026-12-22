---
title: "DEV-075 · Requests apart from developments: definition"
description: The request — a request comes before the cycle, and its branch is cut when it is taken
owner: Kevin
version: "0.1"
updated: "2026-12-22"
status: draft
origin: RECLEE-1442
---

# DEV-075 · Requests apart from developments

**Scope:** the decision, the request's entity, and the guide of requests. **Track:** `full`, on `feat/requests-apart`.

## What was asked

Kevin, 2026-12-15 to 2026-12-22: *"los pedidos y el desarrollo son dos cosas aparte"*: a client asks for what they want with no branch
in the repo, repeated asks are seen before they are confirmed, and one agreed may bring several developments or join one.

## Items

| Item | State | Client's words |
|---|---|---|
| The decision, `ENT-25` and `ARCH-21` | done | — |
| `pedd` and the reader read those with a branch from before | done | — |
| The Cloud keeps the request until it is agreed | deferred | Its PRD is in the Cloud's repo |

## Decisions

[`DEC-77`](../../decisions/DEC-77-requests-apart.md).

## No impact

| Changed | In | Why |
|---|---|---|
| `ENT-25` | `all` | New, and read by nothing in the packages yet |
| `ENT-06` | `all` | Its branch is cut later; its states and what `pedd` reads of it are the same |
