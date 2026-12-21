---
title: "DEV-066 · One place per datum: definition"
description: The request — each datum written once, in the item that decides it, the others linking to it, and a warning for what is written twice
owner: Kevin
version: "0.2"
updated: "2026-12-21"
status: draft
---

# DEV-066 · One place per datum

**Scope:** where permissions, a transition's trigger, a module, a glossary line and a display format live
among the items of [the map of a definition](../../foundations/architecture/definition-map.md), and the check that warns
of what sits in the wrong place. What each item is stays as it is: that is tasks 04 and 06.
**Track:** `feat`: a new check, `repeated`, and the format of a PRD's actions and of a transition.

## What was asked

Kevin, 2026-12-15, task 03 (RECLEE-1394): permissions only in the matrix of Permissions, sign-in in Authentication,
the PRD names its actions and a state change too, without saying which roles may; a module is an area of the
business, not a screen; the glossary leaves the name and the link of what has its own page; the rules of how
something is shown go to the Design System; `pedd check` warns of what is repeated, without stopping. Done
when today's projects still read and what is repeated shows as a warning. Ignacio, 2026-12-21: to do it, all
at once, and review it after. Twenty-one readers of the item pages, the same day, could not tell where six
cases go; they are the table of where a datum goes.

## Items

| Item | State | Client's words |
|---|---|---|
| Sign-in only in [Authentication](../../foundations/architecture/items/authentication.md) | done | "Cómo se entra va en Autenticación" |
| Who may do what only in the matrix of Permissions; a PRD names its actions under `## Actions`, and the `prd` view draws who may from the matrix | done | "Permisos: solo en la matriz del ítem Permisos" |
| A transition starts `When` with what fires it, an action or an event; `By` goes, and still reads | done | "y un cambio de estado también, sin decir qué roles pueden" |
| A module is an area of the business; each screen names its one module ([`RULE-54`](../../foundations/rules/definition.md#rule-54), [`ENT-21`](../../foundations/domain/module.md)) | done | "Módulo: un área del negocio, no una pantalla" |
| A glossary term with its own page keeps one line of 20 words at most | done | "si algo tiene ficha propia, deja el nombre y el enlace" |
| A display format is the Design System's `Formats`, never a rule | done | "las de formato en pantalla pasan a Sistema de diseño" |
| `pedd check`, `repeated`: warns of a PRD's matrix, a transition's `By`, a long glossary line next to `Defined in` | done | "`pedd check` avisa de lo repetido, sin frenar" |
| Where a datum goes, in the map of a definition | done | — From the review of task 02 |
| Research, [`MKT-45`](../../foundations/market/one-place-per-datum.md) | done | — AGENTS.md: the alternatives first |
| `@openpedd/reader` 0.25.0 · `@openpedd/cli` 0.27.0 | done | — |

## Decisions

In [`DEC-68`](../../decisions/DEC-68-one-place-per-datum.md).

| Decision | Instead of |
|---|---|
| The `prd` view draws who may do each action from the matrix | A PRD with no view of who may, or a copy checked against the matrix |
| The glossary line keeps up to 20 words | An empty cell, which leaves the glossary useless to look up |
| Formats stay in the Design System, as DEC-66 set | General Requirements, where most of MKT-45 points |
| A transition's trigger at the start of `When`, as UML writes it | An `Action` column apart, which repeated it and left events out (Ignacio, 2026-12-21, after testing on Escoba 15) |
| No warning on a rule that reads like a format | A guess from the wording |
| OpenPEDD's own three PRDs with a `Permissions` matrix keep it, and warn | Deleting it: OpenPEDD has no `Roles & Permissions` of its own to draw it from |

## Summary

Each datum has one owner among the items, and the [map of a definition](../../foundations/architecture/definition-map.md#where-a-datum-goes)
says which. Who may do what lives only in the matrix of Permissions: a PRD names its actions and a transition
what fires it, and the views draw the roles from the matrix. Sign-in lives in Authentication. A
module is an area of the business, and each screen names its one module. A glossary term with its own page
keeps one line and the link. A display format is the Design System's. `pedd check` warns of each of these
written in the old place, never fails: a project written before still reads.
