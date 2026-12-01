---
title: "DEC-41 · Every product is a pnpm and Turborepo monorepo, with the same tasks in every package"
description: The package manager, the task runner, the internal packages, the shared configs and the versions of every product started with OpenPEDD
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# DEC-41 · Every product is a pnpm and Turborepo monorepo, with the same tasks in every package

**Date:** 2026-12-01 · **Builds on:** [`DEC-22`](DEC-22-monorepo-default.md)

| What | Decided |
|---|---|
| **The tools** | Always **pnpm** (12, pinned in `packageManager`) and **Turborepo** (2): no other manager or runner. Node from `.nvmrc`, `engines` at the LTS the examples ask (`>=24`) |
| **The tasks** | Every package runs the same names: `dev`, `build`, `lint`, `check-types`, `test`. The root only delegates (`turbo run <task>`), holds the repo's tooling and the spec checks, and depends on nothing an app uses |
| **Internal packages** | Read from their source (Just-in-Time): `exports` by subpath to `.ts(x)`, no build, no barrel. Only a package published to a registry compiles, with `tsc` to `dist/` and changesets |
| **Shared configs** | `packages/typescript-config` and `packages/eslint-config`, extended by every package, never copied; Prettier at the root. No root `tsconfig`, no project references |
| **Names** | Every package is `@<project>/<folder>`, `private` |
| **Versions** | Each outside dependency used by two packages or more has one version, in the catalog of `pnpm-workspace.yaml` (`catalog:`); a workspace package is `workspace:*` |
| **TypeScript** | 6.0, strict, while `typescript-eslint` does not support 7; the move to 7 is a change of its own |
| **Lint** | ESLint 10, flat config: `eslint-config-next` in the Next apps, which brings `jsx-a11y` for the interface rules; React, its hooks and `jsx-a11y` in `ui`; `@eslint/compat` adapts the plugins that predate ESLint 10 |
| **The check** | `check-workspace`, in the template's scripts, holds every row above and runs with `pnpm check` |

The rules are in [`ARCH-03`](../foundations/architecture/workspace.md#tooling).

**Why:** one shape for every product lets an agent build in any of them without learning a new
layout, and a tool, not a prompt, keeps it ([`RULE-24`](../foundations/rules/cycle.md#rule-24)).
Turborepo is the runner the starters use and its local and Vercel caches are free; pnpm's catalogs
keep versions in one place. Packages read from their source cost no build step, and Next 16
transpiles them on its own ([`MKT-26`](../foundations/market/monorepo-conventions.md)).

**Discarded:** Nx, whose distributed cache is paid; npm and Yarn workspaces, which have no catalog;
compiled internal packages, a build step per package for no consumer that needs one; TypeScript 7 now,
which `typescript-eslint` and `eslint-config-next` refuse; Biome, faster, while the lint Next documents and ships is ESLint's;
`turbo boundaries`, still experimental, whose rules `check-workspace` covers meanwhile.
