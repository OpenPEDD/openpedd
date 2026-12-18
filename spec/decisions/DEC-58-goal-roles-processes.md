---
title: "DEC-58 · A process has versions, and each piece of the business is written once"
description: How the goal, the roles, the processes and the initial assessment are written, what pedd check controls in them, and what the client does with them in the Cloud
owner: Kevin
version: "1.0"
updated: "2026-12-18"
---

# DEC-58 · A process has versions, and each piece of the business is written once

**Date:** 2026-12-18 · Closes how the four items of Business in [`ARCH-24`](../foundations/architecture/definition-map.md) are filled

| Decided | Why |
|---|---|
| **The files are `initial-assessment.md` and `processes.md`**, in `foundations/business-map/`. A project with `as-is.md` and `to-be.md` reads the same and is asked for nothing new | A file is called as its item. *To-be* says nothing from the second version on: what was to come is what there is |
| **A process has a version and a state**, `planned` or `current`. The next version goes in the same file, under the current one, naming the development that asks for it; once `verify` proves it, it replaces the current one, and git keeps the old | How the work is done today and what is coming are read together. Keeping every version would make the file grow with each change |
| **Each objective has an ID, `OBJ-nn`**, and each process names the ones it serves | A process that serves none, or an objective nothing serves, can be found |
| **The starting value lives in the assessment, the target in the goal** | One was measured on a date and never changes; the other is decided and may. `pedd` joins them ([`RULE-01`](../foundations/rules/writing.md#rule-01)) |
| **The value of today is never written by hand**: it is read from a connected metric, and until there is one the view shows the start and the target | A number typed once is stale the next day, and nobody sees it |
| **One role answers for each process, and the rest take part**, both written in the process. A role does not list its processes | Several responsible is the first mistake of a responsibility matrix ([`MKT-42`](../foundations/market/goals-roles-processes.md)); a list in two places drifts |
| **Who takes part from outside**, a client or a supplier, is a row of `Roles` held `outside` | A real map names them in its steps; they hold no access and answer for nothing |
| **`pedd check` fails on a contradiction and warns on what is missing** | Two responsible roles cannot both be right. A process half written is a conversation still going |
| **In the Cloud the client reads, comments and confirms**: who does the work confirms their process, who decides for the business approves the goal, the roles and the processes together. The team writes every change | A direct edit could contradict another item with nobody looking |
