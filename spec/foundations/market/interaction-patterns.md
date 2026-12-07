---
title: Editing, saving, the URL, forms, focus and conflicts
description: MKT-32 · How Atlassian, Primer, GOV.UK, the WAI-ARIA patterns, NN/g, Baymard, MDN, TanStack Router, nuqs, Confluence and Figma handle edit in place, autosave and leaving, state in the URL, validation timing, focus, and edit conflicts. Surveyed 2026-12-02
owner: Kevin
version: "1.0"
updated: "2026-12-02"
---

# MKT-32 · Editing, saving, the URL, forms, focus and conflicts

Surveyed on 2026-12-02 from each source's page. Not readable: Salesforce's and SAP Fiori's guides
(403); Notion, Airtable and Linear do not document their editing.

| Topic | Source | What it says |
|---|---|---|
| Edit in place | [Atlassian](https://atlassian.design/components/inline-edit/usage) | Read and edit views styled the same, visibly editable; Return saves, Esc cancels; blur saves, except long text (`keepEditViewOpenOnBlur`); never inside a form |
| | [Primer](https://primer.style/product/scenario-patterns/edit) | Enter saves a single line, a multi-line editor has its own Save; a visible Cancel, and Escape restores; never discard half an edit on Escape or a click outside; focus in, and back to the trigger; a failed save keeps the editor open with the error beside it; the edit control shows on focus, not only hover |
| | [WAI-ARIA grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | In a grid, Enter or F2 edits a cell; Escape returns to navigation and may undo |
| Saving and leaving | [NN/g](https://www.nngroup.com/articles/efficiency-vs-expectations/) · [Primer](https://primer.style/ui-patterns/saving) | People assume nothing changed until Save; a "Saved" label tells them. Typed inputs save explicitly, toggles at once; **never both in one form** |
| | [Google Docs](https://workspaceupdates.googleblog.com/2020/06/new-save-status-online-offline-google-docs.html) · [Shopify save bar](https://shopify.dev/docs/api/app-home/apis/save-bar) | The save state always beside the title (Saving…, saved, offline); a bar with Save and Discard while there are unsaved changes, and a confirmation before leaving |
| | [MDN `beforeunload`](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) · [web.dev](https://web.dev/articles/bfcache) · [React Router `useBlocker`](https://reactrouter.com/api/hooks/useBlocker) | Listen only while there are unsaved changes, remove after saving; the browser's text cannot be changed; an in-app guard covers in-app navigation, `beforeunload` the reload and the closed tab |
| | [TinyMCE](https://www.tiny.cloud/docs/tinymce/latest/autosave/) | A draft kept locally every 30 s, offered back when the editor opens empty |
| The URL | [Baymard](https://baymard.com/blog/back-button-expectations) | 59 % of sites break Back; 27 % on filters and sort. A view the person sees as new gets a history entry |
| | [TanStack Router](https://tanstack.com/router/latest/docs/framework/react/guide/search-params) · [nuqs](https://nuqs.dev/docs/options) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState) | Search params are state that survives a reload and can be shared; validated on read with defaults. Typing replaces the entry, debounced (~500 ms); too many writes throw |
| Validation | [GOV.UK](https://design-system.service.gov.uk/components/error-summary/) | Validate on submit; an error summary at the top takes focus, each error links to its field; "Error:" before the title; never clear a field; never disable the button |
| | [NN/g](https://www.nngroup.com/articles/errors-forms-design-guidelines/) · [Baymard](https://baymard.com/blog/inline-form-validation) · [Smashing](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/) | No error until the person leaves the field; once in error, it clears as they type ("reward early, punish late"); a disabled submit drives abandonment |
| | [MDN `aria-invalid`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid) · [WCAG 3.3.1, 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) | An empty required field is not invalid before submit; the error in text, tied to its field; legal or financial data confirmed or reversible |
| Focus | [WAI-ARIA dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [WCAG 2.4.3, 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) | Closed, focus returns to what opened it, or the next logical element; a focused element never hidden under a sticky bar |
| | [Gatsby's study](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing/) · [Next.js](https://nextjs.org/docs/architecture/accessibility) · [Arizona](https://accessibility.arizona.edu/web-apps/focus-management) | On a route change, focus near the top (the heading) and the page announced from a unique title; after a delete, the next item, the previous, or the list; "verify focus is never lost" |
| Conflicts | [MDN conditional requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests) · [Confluence](https://confluence.atlassian.com/conf95/concurrent-editing-and-merging-changes-1573750161.html) | A write carries the version it read (`If-Match`); a stale one gets 412. Changes that do not overlap merge; on a real conflict: continue, overwrite or cancel |
| | [Jira](https://jira.atlassian.com/browse/JRACLOUD-6146) · [Figma](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/) | Jira: the last save silently wins, asked for since 2005. Figma: last writer wins per property, because every change shows live |

## What most agree on, and where they part

| Most agree | They part on |
|---|---|
| Escape restores, Enter saves one line; editable visible without a pointer; a failed save stays open | Blur saves (Atlassian) or must not lose work (Primer) |
| The save state always shown; leaving asks only while something is unsaved | Autosave beside Save (NN/g) or never mixed in one form (Primer) |
| Filters, sort, page, tab and search live in the URL; typing never adds history | A filter adds a history entry (Baymard) or replaces it (nuqs) |
| No error while the field is first typed; the error beside it, in text; the input kept; submit enabled | Validate on submit only (GOV.UK) or on leaving the field (NN/g, Baymard) |
| Focus never falls to the page; it returns to the trigger or its neighbour | On a route change: the heading (Arizona) or a skip link (Gatsby) |
| A stale write is never applied in silence; the person's input is kept | A live product lets the last writer win per field (Figma, Linear) |

What OpenPEDD takes, and where it departs, is [`RULE-36`](../rules/interaction.md#rule-36) to
[`RULE-41`](../rules/interaction.md#rule-41).
