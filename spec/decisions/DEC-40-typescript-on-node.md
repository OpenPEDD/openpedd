---
title: "DEC-40 · The CLI and the MCP are TypeScript on Node, compiled by tsc, in a pnpm workspace"
description: The language, the build and the package manager of OpenPEDD's code, and the order it moves in
owner: Kevin
version: "1.1"
updated: "2026-12-21"
---

# DEC-40 · The CLI and the MCP are TypeScript on Node, compiled by tsc, in a pnpm workspace

**Closes:** `Q-11` · **Date:** 2026-12-01 · Amended by [`DEC-69`](DEC-69-scripts-in-typescript.md): the scripts that `template/` and the skills copy are TypeScript too, run by Node with no build

| What | Where it lives |
|---|---|
| **The language**: TypeScript, strict, erasable syntax only, on Node; the published packages keep `engines: node >=20` | [`ARCH-01`](../foundations/architecture/overview.md) |
| **The build**: `tsc` (TypeScript 7) compiles `src/` to `dist/` with its `.d.ts`; `dist/` is what is published and what the CLI and `pnpm run view` import. The tests are TypeScript too, run by Node against the build | [`ARCH-20`](../foundations/architecture/reader.md#build) |
| **The workspace**: pnpm; a package depends on another as `workspace:*` | `pnpm-workspace.yaml` |
| **The order**: `@openpedd/reader` first, then `@openpedd/cli`, then the MCP when it is written. The scripts that `template/` and the skills copy into a project stay JavaScript, run by plain `node` | [`ARCH-20`](../foundations/architecture/reader.md#build) |

**Why:** the Cloud imports the reader from another repository at a pinned version, and only types
tell it, when it compiles, that a shape it reads has changed. The MCP SDK is TypeScript too. Plain
`tsc` is the one builder that uses TypeScript 7 whole today; the bundlers wait for its compiler API
([`MKT-28`](../foundations/market/typescript-build.md)).

**Discarded:** publishing `.ts` and letting Node strip it, which Node refuses under `node_modules`;
reading the workspace's source through a `development` export condition, which every tool must be told
and the published package carries; tsdown, pkgroll and zshy, which reach TypeScript 7 only through a
beta; tsup, no longer kept up; types in JSDoc checked over JavaScript, which keeps the files as they
are but writes every type twice as long and still needs a build to ship them.
