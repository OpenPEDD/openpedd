---
title: Measuring screens
description: ARCH-25 · How every screen is opened in every state, role, width and theme, measured, compared with the base, and reported as the closing checklist
owner: Kevin
version: "1.6"
updated: "2026-12-03"
---

# ARCH-25 · Measuring screens

A screen is checked by **measuring it, not by looking at one screenshot of its ideal state**: every
state it can reach ([`RULE-32`](../rules/interface.md#rule-32)), at every width and theme, with the
keyboard, with its writes failing, and against how it looked before. `design` measures in its closing
passes, `design-judge` measures again, `build` measures once more after wiring the real data, and `/design-audit` measures what exists
([design](../../modules/design/prd.md), [`DEC-37`](../../decisions/DEC-37-interface-quality.md)).

## The development menu and its URL [#the-url-contract]

In development only, the app opens every state of the inventory from a menu, and from its URL:

| Parameter | Does |
|---|---|
| `pedd-state=<state>` | The seam returns that state |
| `pedd-role=<role>` | Signs in as that role's test user |
| `pedd-theme=light\|dark` | Forces the theme |
| `pedd-delay=<ms>` | Every read waits that long |
| `pedd-fail-writes=1` | Every write fails |
| `pedd-conflict-writes=1` | Every write is refused as stale: someone changed the record since it was read ([`RULE-41`](../rules/interaction.md#rule-41)) |

Once the state is on screen, the page sets `<html data-pedd-state="<state>">`. **A state the page does
not confirm is reported as not confirmed**: the screen may be showing another one.

| Rule | Why |
|---|---|
| The view that draws the screen's main content sets it, once that content is drawn in the state asked for; a read inside it (a panel, a count) does not | One screen, one confirmation |
| In development it holds on live data too: the seam answers a forced state before it reads | Otherwise `build`'s wiring silences the menu |
| A product with a development menu of its own reads these parameters on top, mapped onto its own; the plan's `paramPrefix` when only the prefix differs | The sweep speaks one contract |
| Each role signs in as its test user, seeded into the local database from the `Test Data`: the plan's `login` per role, its credentials read from the environment, never written in the plan. A screen whose route differs per role names one per role | `pedd-role` switches users only on the mockup's data |

## The sweep [#the-sweep]

The app keeps one plan, `design-sweep.json`, with **every screen of the product**: its route, its
states, the roles that reach it, and one action per inline state and per write (click, hover, fill,
press, wait) with what each must show. Each change adds its screens. The sweep, a script of the
`/design` skill on Playwright, opens each screen of the plan in each state, role, width and theme:

| At each | Measures |
|---|---|
| Load | A screenshot; overflow, clipping, targets under 24 px, unnamed controls, unlabelled fields, contrast and headings, in the rendered page; axe at WCAG 2.2 AA; console errors |
| Slow load, per width | Frame by frame, what moves, shows late or blanks as the data arrives; watched actions and the design alike ([`ARCH-28`](stability-checks.md)) |
| Keyboard walk | What Tab cannot reach, focus hidden under something or with no indicator, traps, focus that jumps back up |
| A mode the plan lists | Forced colors and more contrast, emulated, at the narrowest and widest width; zoom at 200 % (WCAG 1.4.4) and WCAG 1.4.12's text spacing, at the widest |
| Action | Whether its steps ran and what it must show appeared (an element, its text, a field's value), with a screenshot |
| Touch, when the plan has it | Each touch action with real touch events, with motion and reduced; each screen at the phone's width per theme: overflow, targets under 44 px, axe ([`ARCH-31`](touch-checks.md)) |

A page is measured once it settles: no request left in flight, or the `ready` selector the plan
names, and its state confirmed when it speaks the contract; never at a fixed delay after load. A
product's first plan is generated from its routes, each in its default state; each change then adds
its screens' states and actions. The sweep writes outside the repository unless told where: a
change's evidence goes in `changes/<CHG>/evidence/design`. **Work with no change** (an audit asked
for alone, a small request) keeps its evidence and reports in `design-runs/<YYYY-MM-DD>-<name>/` at the
project's root, the request named in each header.

## Against the base [#against-the-base]

After the refactor, every screen of the plan is captured on the base and on the change, on the same
machine, and compared pixel by pixel, and so is its accessibility tree, line by line: a button that lost its name changes no pixel. **A screen outside the change that changed is meant, by a delta
that says so (a token, a shared piece), or it is a regression.** Two screenshots are compared only
when the same system and browser took both: fonts render differently on each. **Both sides are
measured the same way**, with the same settle and states. A base without the URL contract (the
change brings it) is compared in each screen's default state only; the states the change adds have
no base.

In `build`, the base is the design's own screenshots, kept in `changes/<CHG>/evidence/design`: what
the person approved is what the wired screen is compared with ([build](../../modules/build/prd.md#with-screens)).

## The closing checklist [#the-closing-checklist]

What the closing passes deliver: one row per screen of the inventory, one column per check (states
confirmed, pieces outside the catalog, values outside the system, copied code, layout shift, inline states, widths, axe, keyboard,
writes, copy, against the base), **each cell with the number the tool printed, or *not run* and why**
([`RULE-22`](../rules/cycle.md#rule-22)). The agent does not tick its own list; the judge runs every cell
again ([`RULE-24`](../rules/cycle.md#rule-24)). The screenshots are read too: a number says what broke;
only the picture says whether the screen reads right.

## The tools

| Tool | Reads | Source |
|---|---|---|
| `scan-pieces` | The catalog read from the code, when no MCP serves it, each piece's status (`experimental`, `stable`, `deprecated`), and its pieces with no docblock or story; over a change, also every use of a deprecated piece; over a change: the pieces used, local components that look like a catalog piece, raw elements a piece replaces | The `/design` skill |
| `token-contrast` | Every pair of tokens that meets on screen, as the `Brand System`'s roles declare them, in every theme, as a test; against the base's output, only a pair new or worse fails; with `--ramps`, each ramp's steps: no step back, and from which step it reads as text or as a border ([`DEC-38`](../../decisions/DEC-38-design-foundations.md)) | The `/design` skill |
| `axe-stories` | The catalog's stories with axe, in each theme the catalog switches, from its static build, when the project has no story test runner | The `/design` skill |
| `plan-from-routes` | The app's routes as a first sweep plan, each in its default state | The `/design` skill |
| `scan-styles` | The code: values outside the tokens, inline styles, class sets repeated across files, the values in use | The `/design` skill |
| `scan-copy` | The base locale's messages: generic actions, errors with no way out, plurals with no rule, joined strings, retired names | The `/design` skill |
| `page-check` | The rendered page, at one state and width | The `/design` skill |
| The sweep | Every screen of the plan, as above | The `/design` skill, on Playwright |
| `jscpd` | Blocks of code copied across files | [`MKT-21`](../market/interface-design.md) |
| Playwright, its library and its CLI | The browser: the sweep drives the library; an agent looks and acts by hand with the CLI | [`MKT-22`](../market/agent-browsers.md) |
