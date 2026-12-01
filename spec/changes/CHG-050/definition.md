---
title: "CHG-050 · pnpm: definition"
description: The request — this repo installs, runs its scripts and runs CI with pnpm instead of npm
owner: Kevin
version: "0.1"
updated: "2026-12-01"
status: draft
prds: []
---

# CHG-050 · pnpm

**Scope:** this repo's tooling; no stage, rule or format changes. **Track:** `chore`.

## What was asked

Ignacio, 2026-12-01: use pnpm in the project instead of npm. TypeScript comes after, in its own
change, one package at a time (`packages/reader` first, then `packages/cli`); it closes `Q-11`.

## Items

| Item | State | Client's words |
|---|---|---|
| The workspace is pnpm's: `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `packageManager` pinned; `package-lock.json` gone | done | "usar pnpm" |
| `@openpedd/cli` takes `@openpedd/reader` as `workspace:*`, published as the exact version | done | — |
| CI installs with pnpm on Node 22, and the template's CI installs OpenPEDD's checkout with pnpm too | done | — |
| `AGENTS.md`, the READMEs, `ARCH-20` and the capabilities page say `pnpm` | done | — |

## Keep in mind

| What | Why |
|---|---|
| CI runs on Node 22; the packages still declare `engines: node >=20` | pnpm 11 needs Node 22.13 or later, and Node 20 left support on 2026-04-30. Raising `engines` is a breaking change of its own |
| The framework map is `pnpm run view` | `pnpm view` is pnpm's own command: the registry's data of a package |
| `pnpm pedd check`: the arguments follow the script's name | pnpm hands a `--` to the script, and `pedd` reads it as a command |
| A project made from `template/` still runs its own checks with npm | Its package manager is the project's to choose |

## Summary

This repo moves from npm to pnpm: install, scripts, CI and the docs that name the commands.
