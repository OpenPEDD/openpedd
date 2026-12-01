---
title: Building a TypeScript library
description: MKT-21 · How a TypeScript ESM library is compiled, run and published to npm, and which tools still keep up with TypeScript 7. Surveyed 2026-12-01
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# MKT-21 · Building a TypeScript library

Surveyed on 2026-12-01. Versions and dates are from `npm view` that day. Each row was checked against
the tool's README or release notes; what was not confirmed is marked *unverified*.

## The tools

| Tool | What it is | Version, date | Kept up | Emits `.d.ts` | The limit that matters |
|---|---|---|---|---|---|
| **`tsc`, TypeScript 7** | The compiler, ported to Go, about ten times faster | 7.0.2, 2026-07-08 · 7.1 beta 2026-10-20 | Yes | Yes, with JS emit and `--build` | No compiler API until 7.1; compiles as 6.0 did |
| **Node type stripping** | Node replaces types with spaces and runs the `.ts` | On by default from 22.18 and 23.6; stable from 24.12 | Yes | No | Erasable syntax only, `.ts` in imports, tsconfig ignored, **never under `node_modules`** |
| **tsdown** | A library bundler on Rolldown | 0.23.7, 2026-11-06 | Yes, `0.x` | Yes; with TypeScript 7 only through an experimental path on the 7.1 beta | Builds on Node 22.18 or later |
| **tsup** | A bundler on esbuild | 9.0.0, 2026-10-14 | No: its README sends users to tsdown | Yes | — |
| **unbuild** | UnJS's builder | 3.6.1, 2025-08-15 | Stalled; its successor `obuild` is a beta | Yes | — |
| **pkgroll** | A bundler driven by `exports` | 2.29.1, 2026-11-13 | Yes | Yes, bundled | Needs TypeScript 6 installed beside 7 for declarations |
| **zshy** | A `tsc` wrapper that writes `exports` | 0.8.1, 2026-10-21 | Yes | Yes | Peer `typescript <7`; rewrites `package.json` |
| **tsx** · **Bun** | Runners | 4.23.15 · 1.4.5 | Yes | No | They run code; they do not publish it |

## What decides

| Fact | Source |
|---|---|
| TypeScript 6 made `strict`, `module: esnext` and `types: []` the defaults, and 7 holds them: a library sets `rootDir` and `types` itself | [TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/) · [7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) |
| Node refuses to strip a `.ts` under `node_modules`, and says it will stay so: a published package is JS with its `.d.ts` | [Node: TypeScript](https://nodejs.org/api/typescript.html) |
| Every builder that writes declarations through the compiler API waits for 7.1, or stays on 6 | [pkgroll](https://github.com/privatenumber/pkgroll) · [rolldown-plugin-dts](https://github.com/sxzz/rolldown-plugin-dts) |
| A workspace package read from its source (a `development` export condition) needs the condition told to Node, TypeScript, the tests and the editor alike, ships in the published `package.json`, and stripping through pnpm's links is disputed | [nodejs/node#58429](https://github.com/nodejs/node/issues/58429) · [customConditions](https://www.typescriptlang.org/tsconfig/customConditions.html) |

**Taken:** `tsc` to `dist/` with declarations, tests run with Node's stripping against the build
([`DEC-40`](../../decisions/DEC-40-typescript-on-node.md)).
