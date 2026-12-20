---
title: "DEC-67 · An old name used always fails in every language, a policy says where it comes from and what happens when broken, and a branch says where it comes from"
description: The checks of the Glossary, the Rules and the branches, built
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-67 · An old name used always fails in every language, a policy says where it comes from and what happens when broken, and a branch says where it comes from

**Date:** 2026-12-20 · `@openpedd/cli` 0.26.0

| Decided | Why |
|---|---|
| **Each name no longer used says where it stopped applying: `always`, or the one thing it no longer names**, in the `Glossary`'s third column, `Applies to` ([Glossary](../foundations/architecture/items/glossary.md#checks)) | On a real product 17 of 51 old names still appeared; some were plain words, such as *today* |
| **`scan-copy` reads every language for them: `always` fails, the rest is listed for a person** | A word left behind in Spanish is as wrong as in English |
| **A `policy` with no `Comes from` or no `If broken` warns, and so does a decision table's case with no `Result`**: `pedd check`, `rules` ([Rules](../foundations/architecture/items/rules.md#checks)) | What happens when a rule is broken changes what is built most, and nobody asks it |
| **A change branch with no `changes/<DEV>/` of its own warns** ([`ARCH-06`](../foundations/architecture/branches.md)) | `pedd branch` always writes it: a branch without it comes from nowhere anyone can read |

| Option | Discarded, and why |
|---|---|
| Forbidding every old name | It rejects correct texts |
| Failing a branch with no development | A dependency update or a fix of the CI has none, and is right |
