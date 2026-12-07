---
title: Navigation rules
description: When something is a screen and when a drawer over one, how a drawer keeps its address, stacks and asks before losing work, how navigating moves, and where the account and the settings live
owner: Kevin
version: "1.2"
updated: "2026-12-07"
---

# Navigation rules

They apply where the [interface rules](interface.md) do: `design` marks each route screen or drawer,
`build` wires it, `verify` reviews it. Where a drawer sits on each device is
[`RULE-46`](mobile.md#rule-46); surveyed in [`MKT-37`](../market/navigation-and-drawers.md);
measured by the sweep ([`ARCH-29`](../architecture/navigation-checks.md)).

## RULE-51 · Creating or editing what belongs to a screen happens in a drawer over it [#rule-51]

A page of its own is kept for long work and for a list that grows. The person never loses the screen
they came from, nor their place in it.

| A drawer | A screen |
|---|---|
| Creating or editing a record of a few fields (a product, a contact, a person) | Long work, minutes long (counting stock, preparing an order) |
| A short action on what is shown (adjust, confirm an arrival, request) | A form whose lines grow, with totals (an order, a receipt) |
| The account of who signed in (my account, the password) | A working screen (selling, the plant's wall display) |
| A form opened from another (a type, while creating a product): they stack | A comparison that needs the whole width (the invoice against what arrived) |

On a desktop, a list's record opens its detail in a panel beside the list, which stays usable; on a
phone, its detail is a screen. The inventory marks each route screen or drawer, with why.

## RULE-52 · A drawer has an address, stacks, and never loses what was typed [#rule-52]

| Moment | What happens |
|---|---|
| Open, on a phone | Edge to edge from the bottom with its handle; the screen behind scales to 92 % and dims, unblurred, so where it came from shows |
| Open, on a desktop | A panel on the right, 480 px, over the dimmed screen. A side panel beside a list dims nothing, stays when the list is touched, and starts under the top bar |
| Its actions | The primary one first in its footer, fixed at the foot; on a phone, a pill the whole width |
| Its address | `?<thing>=new` or `?<thing>=<id>` over its screen ([`RULE-38`](interaction.md#rule-38)). Opening adds a history entry, with no trip to the server; a link or a reload opens the screen with it open |
| Closing | Close, Escape, swiping down, a touch outside, Back. One this visit opened goes back a step, so Back never reopens it |
| With something typed | Each way of closing asks first: *Leave without saving?* ([`RULE-37`](interaction.md#rule-37)) |
| Stacked | At most two: the second renders inside the first; its back arrow returns with what was typed; what it created comes back chosen |
| Saving | It closes, the usual message shows ([`RULE-34`](interface.md#rule-34)), and the saved row is marked for a moment |
| A record that does not exist, or no permission | It does not open; its key leaves the address |
| Reading | Its body has its loaded shape ([`RULE-48`](stability.md#rule-48)) |
| A page it replaced | Redirects on the server to the screen with the drawer open, keeping the rest of the address |

## RULE-53 · Navigating shows where it went, and the header stays [#rule-53]

A screen's colored header (the hero) never fades: half transparent over the ground, a dark header reads
gray, a flash ([`MKT-37`](../market/navigation-and-drawers.md#navigation-motion)). It stays, as a persistent
element, and what changes moves inside it and under it.

| Navigation | The header | Its text | The content under it |
|---|---|---|---|
| Opening a detail | Stays opaque; goes from the old height to the new in 260 ms | Enters from the right 16 px, fading in, 200 ms | Enters from the right 24 px, fading in, 240 ms, 40 ms later |
| Back: the arrow, a breadcrumb, the browser's | The same | From the left | From the left |
| Another destination: the side navigation, the bottom bar | The same; the marker moves to the touched one at once, before the screen arrives ([`RULE-49`](stability.md#rule-49)) | Fades in rising 4 px, 160 ms | Rises 6 px fading in, 200 ms, 60 ms later |
| The first load; the same route drawn again (loading to loaded); tabs inside a screen | Nothing | Nothing | Nothing |

| Rule | Why |
|---|---|
| The direction comes from what navigated (a tab, Back, the browser's back) in the last second; with none, nothing moves | A Back that only closed a drawer does not move the next screen |
| The route is read from the router, not from the address bar | The address changes after the screen is drawn |
| Only `transform`, `opacity` and the header's clip move: its new height is a clip over its ground, never its box | The layout never moves ([`RULE-48`](stability.md#rule-48)) |
| A screen without a colored header: its content moves as the content column says | One motion for every screen |
| Under reduced motion the header takes its height at once; its text and the content fade, without moving ([`RULE-35`](interface.md#rule-35)) | Reduced motion is not no motion |
| Every value uses `motion.ease.out` | One curve for arriving |

## RULE-58 · The account and the settings open from the avatar at the foot of the side navigation [#rule-58]

The main navigation holds the product's work. Who signed in and how the product is set up open from
their avatar, where people already look for them ([`MKT-37`](../market/navigation-and-drawers.md#the-account-and-the-settings)).

| Part | What it is |
|---|---|
| The avatar | At the foot of the side navigation: the person's avatar and name, and the organization's when they belong to several. A button that opens a menu above it |
| Its menu, in order | My account (a drawer, [`RULE-51`](#rule-51)) · **Settings** · the theme · Help · Sign out, last, apart from the rest |
| Settings | A screen whose sections are a side list inside it, each with its address (`/settings/team`): General, **Team** (the members, their roles, the invitations), Billing, Integrations, Notifications, as the product has them |
| The team | A section of Settings. The main navigation keeps the product's work |
| A section a role cannot change | Left out of the list, as [`Roles & Permissions`](../domain/foundation.md) says |
| On a phone | The avatar at the top right of the header; its menu opens as a drawer from the bottom ([`RULE-46`](mobile.md#rule-46)), with the same entries |
| As a control | A menu button: Enter, Space or a click opens it, the arrows move through it, Escape closes it and gives focus back to the avatar |
