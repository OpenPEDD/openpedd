---
title: "CHG-065 · The promotion passes the branch check: definition"
description: The request — the pull request from the base to the next environment passes the branch check, which took the base for a misnamed work branch
owner: Kevin
version: "0.1"
updated: "2026-12-16"
status: draft
---

# CHG-065 · The promotion passes the branch check

**Scope:** finished changes reach production by a PR from the base (`dev`) into `main`
([`ARCH-08`](../../foundations/architecture/release.md#the-promotion)), and the branch check failed it: it
only knew change and edit branches.
**Track:** `fix`: the spec already had the promotion; the check did not.

## What was asked

Kevin, 2026-12-15: the PR from `dev` to `main` fails, because the check does not accept `dev` as a work
branch. Ignacio, 2026-12-16: to fix it.

## Items

| Item | State | Client's words |
|---|---|---|
| The base into the next environment's branch passes the branch check, through staging when there is one | done | "creo q seria lo mejor si." |
| A promotion is defined with the environments: one step at a time, only what is already on the branch | done | "creo q seria lo mejor si." |
| `@openpedd/cli` 0.21.1 | done | "creo q seria lo mejor si." |

## Decisions

| Decision | Instead of |
|---|---|
| The order is read from `environments` in `workspace.yaml` | A new field, or `dev` and `main` fixed in the code |
| The PR's commit must be on this repository's branch | Trusting the name: a fork can call its branch `dev` |
| What a change branch is asked (one change, no shared commits) is not asked of a promotion | Those rules on a branch that holds many changes by design |

## Summary

To be written when the items close.
