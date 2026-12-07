---
title: "CHG-060 · Screen or drawer, and navigation that moves: definition"
description: The request — a rule that decides what is a screen and what a drawer over one, how a drawer keeps its address and what was typed, navigation with motion, and checks that fail when a drawer has no address, Back does not close it, or closing loses work
owner: Kevin
version: "0.3"
updated: "2026-12-07"
status: draft
prds: [modules/design/prd.md]
---

# CHG-060 · Screen or drawer, and navigation that moves

**Scope:** when a route is a screen or a drawer, how a drawer behaves on each device, how navigating
moves, and how the sweep measures both. **Track:** `full`. Chained on CHG-059, in the same branch.

## What was asked

Ignacio, 2026-12-03, from the same real app (Next.js, shadcn on Base UI): every form was a page, and
back on the list the person had lost their place; moving between screens with no motion felt flat. That
OpenPEDD decide it on its own, with rules, a step in design and build, and checks.

## Items

| Item | State | Client's words |
|---|---|---|
| Drawers, modality, the address of an overlay, unsaved changes, navigation motion, surveyed ([`MKT-37`](../../foundations/market/navigation-and-drawers.md)) | done | "sin duplicar lo que ya exista" |
| Screen or drawer, with its table; a list's detail beside it on a desktop ([`RULE-51`](../../foundations/rules/navigation.md#rule-51)) | done | "una regla para decidir" |
| A drawer: on each device, its address, stacked, asks before losing work, marks what it saved, old pages redirect ([`RULE-52`](../../foundations/rules/navigation.md#rule-52)) | done | "cómo se comporta un drawer" |
| Navigating moves: the colored header stays and never fades; a detail from the right, Back from the left, a destination rises; never the first load ([`RULE-53`](../../foundations/rules/navigation.md#rule-53)) | done | "navegar con movimiento"; "no me convence la animación… es como un flash" |
| The sweep: drawers, redirects, how each navigation moves ([`ARCH-29`](../../foundations/architecture/navigation-checks.md)) | done | "checks que lo verifiquen" |
| The rollout list marks screen or drawer; the shared part and the brief carry the drawer and the motion ([the style](../../modules/design/style.md)) | done | "en build" |
| One name: *drawer*, where the touch rules said *sheet* | done | — |
| The account and the settings open from the avatar at the foot of the side navigation, the team a section of Settings ([`RULE-58`](../../foundations/rules/navigation.md#rule-58)), surveyed ([`MKT-37`](../../foundations/market/navigation-and-drawers.md#the-account-and-the-settings)) | done | "equipo va dentro de configuración y configuración dentro de un dropdown que salga cuando aprieto el avatar del sidebar abajo de todo, como tienen todas las apps" |
| The sweep checks the account menu: the avatar at the sidebar's foot opens it, and Settings holds the team | open | — |

## Summary

Creating or editing what belongs to a screen is a drawer over it, with an address Back closes and a
question before losing what was typed; a page is kept for long work and growing lists. A detail enters
from the right, Back from the left, a destination rises, and the first load does not move. The sweep
opens each drawer from its screen and its address, follows the old pages, and measures each
navigation's direction. The account and the settings open from the avatar at the foot of the side
navigation, and the team is a section of Settings.
