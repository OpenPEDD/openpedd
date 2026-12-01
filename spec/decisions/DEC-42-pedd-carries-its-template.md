---
title: "DEC-42 · pedd carries the template it installs"
description: How pedd init gets the project template at its own version, and what a project records of it
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# DEC-42 · `pedd` carries the template it installs

**Date:** 2026-12-01

| What | Decided |
|---|---|
| **Where it comes from** | `@openpedd/cli` carries `template/` in its npm package, copied from the repository's when the package is packed. In a checkout of this repository, `pedd` reads `template/` itself. `init` needs no network |
| **Its version** | The template's version is the version of the `@openpedd/cli` that carries it: one number, one tag, so the baseline's version ([baseline](../modules/workspace/baseline.md#the-version)) is the CLI's |
| **What a project records** | `.pedd/manifest.json`: that version, and every file `init` wrote with its SHA-256, so `update` tells a file edited by hand from one it may replace |
| **By hand** | `npx degit openpedd/openpedd/template#cli-v<version>` copies the same template without the CLI |

**Why:** the tools that fetch a template from GitHub take a branch, not their own version, so the
template drifts from the tool; Spec Kit moved its templates into its package after rate limits and
closed networks broke `init` ([`MKT-27`](../foundations/market/template-delivery.md)). A hash per file
is what lets an update see a hand edit, which a version alone missed in OpenSpec.

**Discarded:** fetching the template at the CLI's tag, which needs the network and a token on shared
IPs, and fails on closed networks; a template package of its own, a second version to keep in step
with the CLI's; Copier's model of regenerating the old version to diff, which the hashes make
unnecessary for files `init` wrote whole.
