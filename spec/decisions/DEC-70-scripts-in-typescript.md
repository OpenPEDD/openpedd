---
title: "DEC-70 · The scripts and the skills' scripts are TypeScript too, run by Node with no build"
description: Which of OpenPEDD's files are TypeScript run by Node's type stripping, which stay JavaScript, and the Node they need
owner: Kevin
version: "1.1"
updated: "2026-12-22"
---

# DEC-70 · The scripts and the skills' scripts are TypeScript too, run by Node with no build

**Date:** 2026-12-21 · Amends [`DEC-40`](DEC-40-typescript-on-node.md): the scripts that `template/` and the skills copy into a project · Research: [`MKT-28`](../foundations/market/typescript-build.md)

| Decided | Why |
|---|---|
| **`scripts/`, `template/scripts/`, each skill's `scripts/` and `test/`, and the build helpers of the packages are `.ts`**, strict and with erasable syntax only, run by plain `node` with no build ([`ARCH-20`](../foundations/architecture/reader.md#build)) | Node strips the types of a `.ts` outside `node_modules`; a skill is copied to `.claude/skills/` and the template into the project, never under `node_modules` |
| **`pnpm typecheck` checks them** with `tsconfig.scripts.json`, which emits nothing; the CI runs it | Stripping removes the types without reading them: only `tsc` finds a wrong one |
| **They need Node 22.18 or later**: the repository's `engines`, the template's (24 already), and each script's header say so | Type stripping is on by default from 22.18 ([`MKT-28`](../foundations/market/typescript-build.md)); Node 20 is out of support since April 2026 |
| **These stay JavaScript**: the packages' `bin/` files, which npm runs from `node_modules`; `pedd init`'s `human.mjs` hook, run on every message by whatever Node the project has; `page-check.js`, which runs inside the browser page and is typed with JSDoc under `// @ts-check`; the template's ESLint configs, which are the project's own | Node never strips under `node_modules`; a hook that fails stops the person's message; a browser runs no TypeScript |
| **The published packages keep `engines: node >=20`** | They ship `dist/`, JavaScript, as DEC-40 set |
| **A change branch may be named `refactor/`**, as a `chore` ([`ARCH-06`](../foundations/architecture/branches.md#the-branch)) | It is the known name for ordering code without changing what it does; `pedd branch` still cuts by track |

| Option | Discarded, and why |
|---|---|
| Keeping the scripts JavaScript, as DEC-40 had it | Two languages in one repository, and the skills' scripts, about 2,400 lines, with no type checked |
| Types in JSDoc over the `.mjs` | Every type written twice as long, the reason DEC-40 gave for TypeScript |
| Compiling the scripts to JavaScript | A build step for files that are copied and run as they are |
