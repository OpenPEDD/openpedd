---
title: A style across the product
description: Stage 3 · How a style approved in the design canvas is drawn from every screen's real content, marks each route screen or drawer, is built on every screen it applies to, split among agents, and proven against its design
owner: Kevin
version: "1.3"
updated: "2026-12-20"
status: draft
---

# A style across the product

A style is a way the product's screens look and behave, picked in the design canvas: a summary edge
to edge with its bar inside, the figure large, round actions under it, rows with an icon tinted by
their state. It holds on every screen it applies to ([`RULE-50`](../../foundations/rules/fidelity.md#rule-50));
it loads as it looks ([`RULE-48`](../../foundations/rules/stability.md#rule-48)).

## Drawing it [#drawing-it]

| Step | Does |
|---|---|
| 1. **The content** | `sweep --content` over the product's plan: what each screen shows, region by region ([`ARCH-28`](../../foundations/architecture/stability-checks.md#the-designs-data)) |
| 2. **The templates** | In Claude Design, one template per format, phone and desktop, that draws a board for each screen from that data, every region carrying its `data-pedd-region` name. When it cannot read the data, the templates are HTML pages on the change branch ([`DEC-63`](../../decisions/DEC-63-technical-defaults.md)) |
| 3. **The options** | Two or three, on the key screens, as the design stage draws any option ([design](prd.md#procedure), step 5); each pattern loading beside loaded; a drawer on the phone, the side panel on the desktop, two drawers stacked, and animated boards of the three navigations ([`RULE-51`](../../foundations/rules/navigation.md#rule-51) to [`RULE-53`](../../foundations/rules/navigation.md#rule-53)) |
| 4. **Picked** | The person picks; the templates then draw **every** screen with it. The canvas is the whole product, and the reference each screen is compared with |

## The rollout list [#the-rollout-list]

Before code, one row per route, under design in the change's issue ([`ARCH-15`](../../foundations/architecture/tracker.md#the-issue)):

| Route | Screen or drawer | Summary (figure, chips) | Actions | Filters | Rows | Fits |
|---|---|---|---|---|---|---|
| `/invoices` | Screen | Due this month · paid, overdue, draft | New, Send all | Status | Icon by state, amount, state on the right | Yes |
| `/invoices/new` | Drawer `?invoice=new`: a few fields; the page redirects | — | Save | — | — | Yes |
| `/orders/new` | Screen: its lines grow, with totals | — | — | — | — | Yes |
| `/settings` | Screen | — | — | — | — | No: a form, not a list; keeps its layout |

Each **no**, and each route that stays a screen, says why ([`RULE-51`](../../foundations/rules/navigation.md#rule-51)). Each choice the design did not make is an `assumption` delta, and so is each change of behavior (*saving now closes*).

## Building it with agents [#building-it-with-agents]

What coordinates is a workflow script, never a model ([`ARCH-04`](../../foundations/architecture/agents.md#how-agents-work)).

| Step | Who | Does |
|---|---|---|
| 1. **The shared part** | One session, first, committed | The frame (bars, the screen's container), the shared components in their loading mode, the tokens; the drawer on every width with its address hook, the server's redirect helper, the saved row's mark, and the navigation's motion. Every decision two screens would make apart is made here once |
| 2. **The areas** | One session per area, in parallel, each from the shared commit | Its own routes, folders and copy files, nothing shared touched ([one writer per set of files](../../foundations/architecture/agents.md#how-agents-work)). Its brief: its screens' boards and content as data, the rules, and its acceptance: the sweep with `--only` its screens, with its drawers and redirects. It says, too: the primary action first in a drawer's footer; a stacked drawer renders inside the one under it; every form hands its unsaved state to its drawer; a drawer's body never shrinks its blocks |
| 3. **The reports** | Each area | Per screen: what changed, what became a drawer, what stayed a screen and why, what still differs from its board and why, what may move, what it needs from the shared part |
| 4. **The shared fixes** | One session | What the areas asked of the shared part |
| 5. **The whole product** | One session | The sweep over every screen: holds still, against the design, the drawers, the redirects, the motion, axe and the console, 390 and 1280, light and dark |

## Reported [#reported]

Design's notes in the change's issue close ([design](prd.md#procedure), step 13) with: what was measured and with
what; what did not run ([`RULE-22`](../../foundations/rules/cycle.md#rule-22)); what may still move, and
why; what still differs from the design, and why; what became a drawer and what stayed a screen, and why; the decisions and changes of behavior taken for the person, to confirm.
