---
title: "CHG-062 · Delivery gaps: definition"
description: The request — the preview a PR is tried on is defined with the environments, and what is still missing to deliver safely is asked
owner: Kevin
version: "0.2"
updated: "2026-12-09"
status: draft
---

# CHG-062 · Delivery gaps

**Scope:** what a product needs around its delivery that the spec names or leaves out: the PR's preview,
backups before a migration, security and license checks, what is recorded after an incident.
**Track:** `chore`: it resolves a contradiction and asks the rest. Chained on CHG-061, whose questions
it numbers after ([`ARCH-06`](../../foundations/architecture/branches.md#a-chained-change)).

## What was asked

Ignacio, 2026-12-09: after the base's protection, what else is missing that may be important; then, to
resolve the preview now and ask the rest, from another branch.

## Items

| Item | State | Client's words |
|---|---|---|
| The preview the person tries a feature on before merging ([the walkthrough](../../foundations/architecture/walkthroughs.md)) is named by no environment: defined as the PR's preview ([`ARCH-08`](../../foundations/architecture/release.md#the-preview), [`MKT-40`](../../foundations/market/preview-environments.md)) | done | "dale, mandemosle mecha nomas. desde otra rama." |
| Whether production's database is backed up before a migration, and a restore proven (`Q-39`) | open | "dale, mandemosle mecha nomas. desde otra rama." |
| Which deterministic security checks run on every PR (`Q-40`) | open | "dale, mandemosle mecha nomas. desde otra rama." |
| Whether the licenses of the dependencies are checked (`Q-41`) | open | "dale, mandemosle mecha nomas. desde otra rama." |
| What is recorded after production breaks (`Q-42`) | open | "dale, mandemosle mecha nomas. desde otra rama." |

## Summary

To be written when the items close.
