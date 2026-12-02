---
title: Writes that answer at once, and motion
description: MKT-31 · How React, TanStack Query, Apollo, SWR, Remix, Zero and NN/g handle optimistic updates, failure, undo and confirmation; and how Material, Carbon, Atlassian, Polaris, Fluent, Apple and practitioners time, ease and limit motion. Surveyed 2026-12-02
owner: Kevin
version: "1.0"
updated: "2026-12-02"
---

# MKT-31 · Writes that answer at once, and motion

Surveyed on 2026-12-02, from each source's own page; the token values from each system's source code
where its site renders only with JavaScript (Material, Fluent, Polaris).

## Writes

| Source | What it says |
|---|---|
| [React `useOptimistic`](https://react.dev/reference/react/useOptimistic) | The optimistic value shows only while the action runs; when it throws, the screen shows what it showed before. The error message is the app's to write |
| [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) | *Via the UI*: draw the pending variables as a faded item, kept on error with a Retry. *Via the cache*, when several places show it: cancel the reads in flight, snapshot, write; restore on error; refetch when settled |
| [TkDodo](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query) | With several writes in flight, refetch only when the last one settles, or the screen flickers |
| [Apollo](https://www.apollographql.com/docs/react/performance/optimistic-ui) · [SWR](https://swr.vercel.app/docs/mutation) | A separate optimistic copy, discarded on error; SWR rolls back by default and drops a read that started before the write |
| [Remix](https://v2.remix.run/docs/discussion/pending-ui/) · [React Router](https://reactrouter.com/start/framework/pending-ui) | Optimistic when the next state is known from what was submitted; a busy indicator when it cannot be predicted, the URL changes, or the write has side effects (a payment, an email). Creating a record usually waits |
| [Zero](https://zero.rocicorp.dev/docs/writing-data) · [Replicache](https://doc.replicache.dev/) · [Linear](https://linear.app/blog/rebuilding-delta-sync-read-path) | A local copy makes the screen instant; the server's result is the truth and a rejected write is reverted. Optimistic "when the common case is that a mutation succeeds" |
| [Stripe](https://docs.stripe.com/api/idempotent_requests) | A key the client generates lets a write be retried without happening twice |
| [NN/g, confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/) | Confirm only serious consequences; routine confirmations get clicked through and protect nothing. Go to great lengths to provide undo; buttons name the action |
| [Gmail](https://support.google.com/mail/answer/2819488) · [Material snackbar](https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md) · [Atlassian flag](https://atlassian.design/components/flag/usage) | Undo in a message after the action (Gmail: 5 to 30 s); Retry as the message's action; a critical error never dismisses itself |
| [NN/g, response times](https://www.nngroup.com/articles/response-times-3-important-limits/) · [Nielsen](https://www.uxtigers.com/post/progress-indicators) | 0.1 s feels instant; nothing under about 1 s; a spinner for 2 to 10 s; past 10 s, progress and a way to stop |

## Motion

| Source | Durations | Easing and limits |
|---|---|---|
| [Material 3](https://api.flutter.dev/flutter/material/Durations-class.html) | short 50–200 · medium 250–400 · long 450–600 ms | Standard `cubic-bezier(0.2, 0, 0, 1)`; decelerate to enter, accelerate `(0.3, 0, 1, 1)` to leave |
| [Carbon](https://carbondesignsystem.com/elements/motion/overview/) | 70 · 110 · 150 · 240 · 400 · 700 ms | *Productive* for tasks, *expressive* sparingly; separate entrance and exit curves |
| [Atlassian](https://atlassian.design/foundations/motion) | Interactions 50–150 ms; transitions 150–400 (dropdown 150, modal 250) | "A clarifying layer, not decoration"; under 150 ms what is triggered dozens of times a day; exits faster than entrances; reduced motion: instant |
| [Polaris](https://raw.githubusercontent.com/Shopify/polaris/main/polaris-tokens/src/themes/base/motion.ts) · [Fluent 2](https://fluent2.microsoft.design/motion) | 0–500 ms in 50 ms steps · 50 to 500 ms in eight tokens | Polaris lints every raw `ms` in a transition ([stylelint-polaris](https://github.com/Shopify/polaris/tree/main/stylelint-polaris)); Fluent gives larger elements more time |
| [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/motion) | — | No motion for its own sake; brief feedback; avoid it on frequent interactions; never make people wait for it; never the only carrier of information |
| [NN/g](https://www.nngroup.com/articles/animation-duration/) · [Val Head](https://valhead.com/2016/05/05/how-fast-should-your-ui-animations-be/) · [Emil Kowalski](https://emilkowal.ski/ui/7-practical-animation-tips) | 100–500 ms; a toggle 100, a modal 200–300 · under 300 ms | Ease-out to enter; shorter for frequent actions; none on keyboard actions; never scale from 0; interruptible |
| [web.dev](https://web.dev/articles/animations-guide) · [Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/non-composited-animations) · [stylelint-high-performance-animation](https://github.com/kristerkari/stylelint-high-performance-animation) | — | Animate only `transform` and `opacity`; a layout property janks and can shift the layout; `transition: all` is rejected |
| [WCAG 2.3.3, 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) | Over 5 s, started alone: pause, stop or hide | `prefers-reduced-motion` removes or replaces motion; a fade is not a vestibular trigger, and opacity is not "motion" for 2.3.3 |
| [View Transitions](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available) | — | Same-document transitions Baseline since 2025-10-14; across documents, not Baseline yet |

## What most agree on, and where they part

| Most agree | They part on |
|---|---|
| Optimistic only when the result is predictable and usually succeeds; wait for payments, emails, new records with the server's ID | Whether a failed item disappears (React, Apollo, SWR) or stays with a Retry (TanStack, via the UI) |
| On failure, back to the server's truth, the input kept, an error with Retry; then read again | Showing a pending state at once (TanStack, React Router) or nothing under about 1 s (Nielsen) |
| Undo for the routine, a specific confirmation for the serious | Easing to leave: ease-out (Kowalski) or accelerate (Material, Carbon, Atlassian, NN/g) |
| Motion explains a change; 50–400 ms; from tokens; ease-out to enter, exits faster; none on what repeats | The ceiling: 300 ms (Kowalski) up to 500 (NN/g), 700 (Carbon), 1000 (Material) |
| Only `transform` and `opacity`; reduced motion becomes a fade or nothing | Reduced motion as nothing (Atlassian) or a fade (MDN, Kowalski) |

What OpenPEDD takes from this, and where it departs, is
[`RULE-34`](../rules/interface.md#rule-34) and [`RULE-35`](../rules/interface.md#rule-35).
