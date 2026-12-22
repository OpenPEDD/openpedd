---
title: "DEC-68 · Entities, Permissions, the five items of Architecture and Seed Data are answered: every item of a definition now is"
description: How the last seven items and the seed data are filled, confirmed, checked and shown
owner: Kevin
version: "1.0"
updated: "2026-12-21"
---

# DEC-68 · Entities, Permissions, Architecture and Seed Data are answered

**Date:** 2026-12-21 · Answers the last items of the definition map

| Decided | Why |
|---|---|
| **[Entities](../foundations/architecture/items/entities.md): the client confirms by reading sentences with their own cases; what was used is archived, what never was is deleted; history of money, states and permissions** | A diagram gets a yes without being read; a deleted client would break its orders |
| **[Permissions](../foundations/architecture/items/permissions.md): confirmed one role at a time, and the delicate actions apart; granting roles is an action, never above one's own; each action tested with a role that may and one that may not** | A whole matrix is approved without reading |
| **[Data](../foundations/architecture/items/data.md): access controlled in the system and in the database; always an ORM, and the projects that exist move now, OpenPEDD Cloud first** | One omission would show another's data; we try it on ourselves first |
| **[Authentication](../foundations/architecture/items/authentication.md): how people sign in is decided in each project; a session lasts 30 days and identifies again before a delicate action; a second factor only when the client asks; a shared device is agreed with the client** | It depends on how their people work |
| **[System Structure](../foundations/architecture/items/system.md): it starts from our base, changed only with an `ADR`** | Each start is shorter, and projects look alike |
| **[Environments](../foundations/architecture/items/environments.md): no real data on a free database; one named person is told** | When everyone is told, nobody answers |
| **[Integrations](../foundations/architecture/items/integrations.md): a missing access stops only what uses it; when a provider does not answer, the person goes on and it is tried again** | The rest of the work does not wait |
| **[Seed Data](../foundations/architecture/items/seed-data.md): what is open, the balances and the lists; the client corrects; a rehearsal, then a fixed day; it counts as work of the plan** | Two places at once end up different |
| **A release is prepared on `release/<name>`, optional, and merges into production and the base at the same moment** ([`ARCH-08`](../foundations/architecture/release.md#a-release)) | The base goes on while it is tried, and receives its fixes |
| **A sequence is drawn on one yes to [four questions](../foundations/architecture/definition-map.md#sequence-questions)** ([`ARCH-24`](../foundations/architecture/definition-map.md)), in place of the tests of [`DEC-46`](DEC-46-lean-definition.md) | They are counted or seen; the fourth, something limited that others use too, was missing |

| Option | Discarded, and why |
|---|---|
| Moving a project to the ORM at its next big change of the database | We try it on ourselves first, at the cost of holding the rest |
| Google or a code by mail as the default sign-in | Each project decides |
| A second factor for whoever grants permissions, moves money or sees all | Not imposed: the client decides |

[`DEC-39`](DEC-39-data-model-read-from-schema.md) still says how a schema in SQL is read, until each project moved.
