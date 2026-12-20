---
title: "DEC-60 · A development has the code DEV-nnn, a role may reach its own unit, and the item is System Structure"
description: One code for every kind of work, a scope that fits a team, an area, a branch or a clinic, and the name of the first item of Architecture
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-60 · A development has the code DEV-nnn, a role may reach its own unit, and the item is System Structure

**Date:** 2026-12-20 · Amends [`DEC-57`](DEC-57-items-and-records.md): the name left open for *System*

| Decided | Why |
|---|---|
| **The code is `DEV-nnn`, one for every kind of work** ([`ENT-06`](../foundations/domain/change.md)) | It is the code of a development, the name people use for the work |
| **The type (feature, fix, maintenance) goes apart**, in `track` and in the branch's prefix | A type may change while the work is done; its code is already in commits, issues and tests, and never changes |
| **What was numbered `CHG-nnn` keeps its code**, and both are read everywhere. One count: the next one after `CHG-065` is `DEV` number 066 ([`ARCH-21`](../foundations/architecture/requests.md#numbering)) | No project renames its files to update, and no number names two things |
| **The scope between `yes` and `own` is `own unit`** (*de su unidad*), in place of `group` ([`ENT-02`](../foundations/domain/foundation.md#owners-and-roles)) | It fits a team, an area, a branch, a clinic or a company. On screen it takes the unit's real name |
| **It is used only when the product has teams or areas** | Without them, `yes`, `own` and `no` say it all |
| **`group` still reads**, as `own unit`. *Group* stays as the entity people belong to | No permission matrix breaks |
| **The first item of Architecture is *System Structure*** (*Estructura del sistema*, [item](../foundations/architecture/items/system.md)) | It says what is inside, the parts and their connections, and is not the name of the whole |

| Option | Discarded, and why |
|---|---|
| A prefix per type: `FEAT-nnn`, `FIX-nnn` | A fix that grows into a feature would need another code |
| Renaming the changes already made | Their codes are in the git history, which is not rewritten |
