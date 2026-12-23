---
title: "DEV-077 · Definition checklist: definition"
description: The request — the process lists what to define, says what is missing and the next step, and researches the architecture last
owner: Kevin
version: "0.1"
updated: "2026-12-23"
status: draft
origin: RECLEE-1390
---

# DEV-077 · Definition checklist

**Scope:** the reader, `pedd status`, `pedd init`, `architect` and its research skill. **Track:** `full`, on `feat/definition-checklist`.

## What was asked

Kevin, 2026-12-23: that the architecture be *"una parte del proceso de openpedd del framework"*; that, after completing things, it
*"te vaya diciendo que es lo que falta"*, from *"un checklist de cosas que hay que definir"*; and that the architecture *"se investigue ya
sabiendo lo que se necesita hacer por haber definido todo lo anterior, con el producto y demas y ahi se haga la recomendacion
correspondiente"*.

## Items

| Item | State | Answer |
|---|---|---|
| Goal | not applicable | The same: whoever defines knows where they are |
| Processes | not applicable | The cycle keeps its stages; `architect` opens when the rest is settled |
| Glossary | answered | *Definition checklist* |
| Use Cases | answered | See what a product, or a development, has left to define; research an architecture |
| Modules | answered | `trace` (`pedd status`), `workspace` (`pedd init`), `architect` |
| PRD | answered | The status of a development, `init`'s report, and the research with its recommendation |
| System Structure | answered | The reader computes the checklist, `pedd` shows it: as `pedd status` already did |

## Decisions

[`DEC-79`](../../decisions/DEC-79-definition-checklist.md), after [`MKT-46`](../../foundations/market/architecture-research.md).
