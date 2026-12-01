---
title: "CHG-053 · Every product a pnpm and Turborepo monorepo: summary for Kevin"
description: One page — the monorepo every project starts with, its conventions, and the check that holds them
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# CHG-053 · Every product a pnpm and Turborepo monorepo

Stage: `specify`. Cut from `main`. Asked: that a new project starts with a monorepo's good practices
(scripts, packages, TypeScript), always on pnpm and Turborepo.

| What | Where |
|---|---|
| pnpm and Turborepo, always; the same tasks in every package; the root only delegates; internal packages read from their source; shared `typescript-config` and `eslint-config`; one version per dependency in the catalog; TypeScript 6.0 and ESLint 10 for now | [`DEC-41`](../../decisions/DEC-41-pnpm-turborepo.md) |
| The rules, each held by `check-workspace` | [`ARCH-03`](../../foundations/architecture/workspace.md#tooling) |
| A new project starts with them; an adopted one sees them as a recommended gap | [Baseline](../../modules/workspace/baseline.md#what-a-project-starts-with) |
| What the tools' docs and examples do, and what a build of the template measured: `eslint-plugin-react` needs `@eslint/compat` on ESLint 10; Tailwind needs `@source` for a package read from its source | [`MKT-26`](../../foundations/market/monorepo-conventions.md) |

Built with it: the template's `pnpm-workspace.yaml`, `turbo.json`, root `package.json`, `.nvmrc`,
Prettier, the shared config packages, `ui` and `i18n` with their `package.json` and `tsconfig`, and
`check-workspace` with its tests. Installed and run with a Next 16 app: lint, type check, build and
the cache pass.
