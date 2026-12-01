---
title: Conventions of a pnpm and Turborepo monorepo
description: MKT-26 · How the tools' own docs and examples lay out tasks, internal packages, shared configs, TypeScript, versions and lint in a pnpm and Turborepo monorepo. Surveyed 2026-12-01
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# MKT-26 · Conventions of a pnpm and Turborepo monorepo

Surveyed on 2026-12-01, from the docs and from `vercel/turborepo`'s `examples/*` at `main`; versions
from `npm view` that day. *Unverified* marks what no source confirmed. The layout itself is
[`MKT-10`](monorepos.md).

## Turborepo 2.11.13 (2026-11-18)

| Practice | What it recommends | Source |
|---|---|---|
| Tasks | `build` with `dependsOn: ["^build"]`, `inputs: ["$TURBO_DEFAULT$", ".env*"]`, its outputs; `dev` with `cache: false, persistent: true` | turborepo.dev/docs/crafting-your-repository/configuring-tasks |
| Type check and lint in parallel | A **transit node**: `"transit": { "dependsOn": ["^transit"] }`, and `check-types` depends on `transit`. The examples still chain `^check-types` | Same page; /docs/guides/tools/typescript |
| The root | `private`; its scripts run `turbo run <task>`; it holds only the repo's tooling; a root task is `//#task` | /docs/crafting-your-repository/structuring-a-repository |
| A package's `turbo.json` | Starts with `"extends": ["//"]`; overrides only `tasks` and `tags` | /docs/reference/package-configurations |
| CI | `--affected` (`--filter=...[main...HEAD]`), which needs `fetch-depth: 0` | /docs/reference/run |
| Docker | `turbo prune <app> --docker` | /docs/guides/tools/docker |
| Remote cache | Vercel's, free; any server of its OpenAPI spec; signed artifacts | /docs/core-concepts/remote-caching |
| `turbo boundaries` and tags | **Experimental** | /docs/reference/boundaries |
| TypeScript project references | "We don't recommend" them; no root `tsconfig` | /docs/guides/tools/typescript |

## Internal packages

| Kind | What | When |
|---|---|---|
| **Just-in-Time** | `exports` points at the `.ts(x)` source; no build. No `paths`; Node's `imports` instead; Turborepo cannot cache its build | Consumers with a modern bundler: "minimal setup". The `basic` example's `ui` |
| Compiled | `tsc` to `dist/`, `exports` with `types` and `default` | The `with-tailwind` and `design-system` examples' `ui` |
| Publishable | Compiled, versioned with changesets | Only what goes to a registry |

**Next 16 needs no `transpilePackages`** for workspace packages: Turbopack transpiles them
(nextjs.org/docs/app/api-reference/config/next-config-js/transpilePackages). A package is imported
by **subpath exports, never through a barrel**, and never by a `../` path into another package
(structuring-a-repository). Internal names take the project's scope: `@repo` is "a placeholder".

## Shared configs (`examples/basic`)

| Package | Holds |
|---|---|
| `typescript-config` | `base.json` (strict, `NodeNext`, `noUncheckedIndexedAccess`, `isolatedModules`, `declaration`), `nextjs.json` (`Bundler`, `jsx: preserve`, `noEmit`, the `next` plugin), `react-library.json` (`jsx: react-jsx`) |
| `eslint-config` | Flat configs `./base`, `./next-js`, `./react-internal`, with `eslint-config-prettier` and `eslint-plugin-turbo` |
| Consumed | `"extends": "@<scope>/typescript-config/nextjs.json"`; `export default nextJsConfig`; both as `workspace:*` devDependencies |

## pnpm 12.25.1 (2026-11-29) and Node

| Practice | What | Source |
|---|---|---|
| Settings | In `pnpm-workspace.yaml`, camelCase; `.npmrc` keeps only auth, registry and proxy (since 11); an unknown setting is an error (12) | pnpm.io/migration-v11 |
| Catalogs | `catalog:` and `catalogs.<name>`; published as a range | pnpm.io/catalogs |
| Builds | `allowBuilds` replaces `onlyBuiltDependencies` (11) | pnpm.io/settings |
| Supply chain | `minimumReleaseAge` (1,440 minutes by default) | Same |
| The pin | `packageManager: pnpm@<exact>` in every example; `devEngines.packageManager` takes a range | pnpm.io/package_json |
| Corepack | **No longer shipped from Node 25** | nodejs.org, corepack |
| Node | 26 is LTS (26.13.0); `examples/basic` asks `>=24` | nodejs.org/dist/index.json |

## TypeScript and lint

| Fact | Source |
|---|---|
| TypeScript 7.0.2 (2026-07-08), with no compiler API until 7.1; 6.0 made `strict`, `module: esnext` and `types: []` the defaults | devblogs.microsoft.com/typescript |
| `next lint` is gone in Next 16 (16.4.6); `eslint-config-next` is flat and bundles `jsx-a11y`, `react-hooks`, `import` and `typescript-eslint` | nextjs.org/docs/app/api-reference/config/eslint |
| **`typescript-eslint` 8.74 requires TypeScript below 6.1**; Next's docs alias TypeScript 6 beside 7 | npm; same page |
| `eslint-plugin-jsx-a11y` 6.10.2 dates from 2024-10 and stops at ESLint 9 in its peers | npm |
| ESLint 9 is no longer supported (9.39.5 is marked so); ESLint 10.16 is current | npm, eslint.org/version-support |
| Biome 2.6.9 needs no compiler API and turns on Next, React and Tailwind rules from the dependencies; Turborepo has a `with-biome` example | biomejs.dev/linter/domains |
| Guards: `sherif` 1.13.0 (one version, root rules), `syncpack` 15.3.5, `knip` 6.49.0 (unused files, dependencies and catalog entries) | npm |

## What it shows

| Finding | From |
|---|---|
| The root delegates, every package runs the same task names, and turbo orders them | Turborepo |
| Internal packages read from their source cost nothing to build; only what is published compiles | Turborepo, Next |
| Versions agree through the catalog, not by hand | pnpm, knip |
| The newest TypeScript and the lint tools disagree today: a template that lints with type information stays on 6.0 | typescript-eslint, Next |
| Pairing a Just-in-Time `ui` with Tailwind 4 is documented by neither side; built here, **the app's CSS holds the `ui` package's classes only with `@source` pointing at its `src`** | Measured below |

## Measured on 2026-12-01

The template installed with pnpm 12.25.1 and a Next 16.4.6 app beside its `ui` and `i18n`:

| Measured | Result |
|---|---|
| `eslint-plugin-react` 7.37.5, which `eslint-config-next` bundles, on ESLint 10 | Fails to load (`getFilename is not a function`); with `@eslint/compat`'s `fixupConfigRules` it runs, and `jsx-a11y` reports an `<img>` with no `alt` |
| `fixupConfigRules` over `core-web-vitals` and `typescript` apart | "Cannot redefine plugin @typescript-eslint"; over both together, it runs |
| `eslint-config-next` in a package with no `next` | Fails: its parser is Next's. A React package needs its own config |
| `next build`, `next typegen && tsc --noEmit`, `turbo run lint` over Just-in-Time packages | Pass with no `transpilePackages`; the second `build` is a full cache hit |
| `minimumReleaseAge: 1440` | Refuses a catalog floor published that day: each floor is a version a day old or more |
