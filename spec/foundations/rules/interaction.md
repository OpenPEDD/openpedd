---
title: Interaction rules
description: How a screen edits in place, saves, keeps its state in the URL, validates a form, moves focus, and handles a write someone else changed first
owner: Kevin
version: "1.1"
updated: "2026-12-03"
---

# Interaction rules

They apply where the [interface rules](interface.md) do: `design` draws them, `build` wires them,
`verify` reviews them. Surveyed in [`MKT-32`](../market/interaction-patterns.md); each is measured by an
action of the sweep's plan ([`ARCH-25`](../architecture/screen-checks.md#the-sweep)).

## RULE-36 · An edit in place is visibly editable, Escape gives back what was there, and nothing typed is lost [#rule-36]

| Moment | What happens |
|---|---|
| At rest | It reads as editable without a pointer: the edit control shows on focus as on hover, or a pencil stays |
| Opening | A click, Enter, or F2 in a grid; focus goes into the field |
| Saving | Enter on one line; a multi-line field has its own Save. A valid change also saves when focus leaves; an invalid one stays open with its error |
| Cancelling | Escape, or a visible Cancel: the previous value back, focus back on what opened it |
| Failing | The field stays open with what was typed and the error beside it ([`RULE-34`](interface.md#rule-34)) |

An edit in place is never inside a form: a form has one Save.

## RULE-37 · The save state is always visible, and leaving asks only while something is unsaved [#rule-37]

| Case | What happens |
|---|---|
| A control that acts at once (a toggle, a choice applied) | Saves at once ([`RULE-34`](interface.md#rule-34)) |
| A form | One explicit Save; never mixed with saving at once in the same form |
| A long text or a document | Saves as it goes, its state beside the title: *Saving…*, *Saved*, *Not saved: offline* |
| Unsaved changes, and the person leaves | An in-app navigation asks, with Save, Discard and Stay; a reload or a closed tab gets the browser's question, listened for only while something is unsaved |
| A long text not yet saved | Kept on the device and offered back when the person returns |
| A write shown at once that the server has not confirmed, deferred, or waiting for a signal | Marked as sending where it shows, until the server confirms it ([`RULE-34`](interface.md#rule-34)) |

## RULE-38 · What the person chose to see lives in the URL [#rule-38]

Filters, sort, page, tab, search and the open item are in the address: a reload, a shared link and
Back give the same view. Read from the URL, each is validated, and one that does not read falls back to
its default. A view the person sees as new (a tab, an item, a filter applied) adds a history entry;
typing replaces the current one, debounced. Personal data and secrets never go in the URL.

## RULE-39 · A form says what is wrong when the person is done, beside the field, and keeps everything typed [#rule-39]

| When | What happens |
|---|---|
| Typing a field for the first time | Nothing is checked; an empty required field is not invalid yet |
| Leaving a field, or submitting | It is checked; the error in text beside the field, tied to it (`aria-invalid`, `aria-describedby`) |
| A field in error, typed again | It clears as soon as it is right |
| Submitting with errors | Focus moves to the error summary at the top, each error a link to its field; with one field, to that field. A page with only the form starts its title with "Error:" |
| Always | Submit stays enabled; a second click is guarded by the server. Nothing typed is cleared. The server checks again and answers per field |

## RULE-40 · Focus is never lost [#rule-40]

| After | Focus goes to |
|---|---|
| A dialog, menu or panel closes | What opened it |
| An item is removed | The next item; the previous when it was the last; the list when it is empty |
| A route changes in the app | The new page's heading, and the page's unique title is announced |
| An edit in place opens, or a form fails | The field; the error summary ([`RULE-39`](#rule-39)) |

The focused element is never hidden under a sticky header or footer (WCAG 2.4.11).

## RULE-41 · A write never overwrites in silence what someone else changed [#rule-41]

Each write carries the version it read; one that is stale is refused (`409` or `412`). Changes to
different fields merge on their own. On a real conflict the person keeps what they typed, sees what
changed, and chooses: take theirs, keep mine, or merge field by field. **Where OpenPEDD departs**:
a product where every change shows to everyone live may let the last writer win per field, as Figma
and Linear do; it says so in `Architecture Rules`.
