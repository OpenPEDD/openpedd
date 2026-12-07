---
title: Layout stability, design fidelity and agents in parallel
description: MKT-36 · How web.dev, the Layout Instability API, React, Next.js, TanStack Query, NN/g, Atlassian, Polaris, Carbon, Playwright, Chromatic, Argos, Figma, Claude Design, Brad Frost, Anthropic, Cognition and Cursor handle loading without jumps, comparing with a design, and splitting a build among agents. Surveyed 2026-12-03
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# MKT-36 · Layout stability, design fidelity and agents in parallel

Surveyed on 2026-12-03, from each source's own page; Material 3, Carbon's skeleton and Atlassian's
loading pages render only with JavaScript and were not read.

## Loading without jumps

| Source | What it says |
|---|---|
| [web.dev CLS](https://web.dev/articles/cls) · [Layout Instability](https://wicg.github.io/layout-instability/) | Good at 0.1 or less. A shift within 500 ms of a tap or a key has `hadRecentInput` and is left out; lab tools measure only the load. Each entry names up to five moved nodes, with their boxes before and after |
| [web-vitals](https://github.com/GoogleChrome/web-vitals) | From Chrome 151, CLS can restart at each navigation inside the app (`reportSoftNavs`) |
| [React `useLayoutEffect`](https://react.dev/reference/react/useLayoutEffect) | Runs before paint and blocks it; does nothing on the server, so what depends on it jumps after hydration. Prefer `useEffect`, or render it where it is known |
| [React `Suspense`](https://react.dev/reference/react/Suspense) · [18.0 changelog](https://github.com/facebook/react/blob/main/CHANGELOG.md) | No fallback renders nothing (since 18). An update in a transition keeps what is shown; a new boundary still shows its fallback. Reveals at most every 300 ms |
| [Next.js `loading.js`](https://nextjs.org/docs/app/api-reference/file-conventions/loading) · [`useLinkStatus`](https://nextjs.org/docs/app/api-reference/functions/use-link-status) | The loading state is prefetched, so navigation is immediate; shared layouts stay. A pending hint is fixed-size and toggles its opacity, after about 100 ms |
| [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/placeholder-query-data) | A detail takes the list's item as `placeholderData`, "showing the content layout as quickly as possible"; `initialData` only for the whole object |
| [NN/g, skeleton screens](https://www.nngroup.com/articles/skeleton-screens/) | Mimics the final page; nothing under 1 s, a skeleton under 10 s |
| [Atlassian skeleton](https://atlassian.design/components/skeleton/usage) · Polaris · [Carbon](https://carbondesignsystem.com/patterns/loading-pattern/) | "Match the size and shape of the expected content so the page does not jump"; real titles that never change; a 600 px image is 600 px of space |
| react-loading-skeleton · [MUI](https://mui.com/material-ui/react-skeleton/) · Chakra | The skeleton inside the real component, sized by its type, or a `loading` prop around the real children |
| [NN/g, response times](https://www.nngroup.com/articles/response-times-3-important-limits/) · [INP](https://web.dev/articles/inp) | 0.1 s feels instant; an interaction is good to its next paint within 200 ms |
| [Playwright](https://playwright.dev/docs/actionability) | No layout-shift API; an element is stable when its box holds for two frames |

**Gap**: no tool samples regions frame by frame after a tap; CLS leaves those shifts out.

## Fidelity with a design

| Source | What it says |
|---|---|
| [Playwright](https://playwright.dev/docs/test-snapshots) · [Chromatic](https://www.chromatic.com/docs/threshold/) · [Argos](https://argos-ci.com/docs/llms-full.txt) · Percy · BackstopJS · Lost Pixel | Compare a build with an approved build, pixel by pixel: Playwright 0.2 per pixel, Chromatic 0.063, Argos 0.15 over 20 px (a step of Tailwind blue passes), BackstopJS 0.1 % |
| [Figma compare](https://help.figma.com/hc/en-us/articles/15023193382935) · Check designs · Code to canvas | Compares design versions; lints a design against its system; captures the running app as flat layers. None compares code with a design by number |
| [Claude Design](https://www.anthropic.com/news/claude-design-anthropic-labs) | A handoff bundle to Claude Code; checks its output against the design system. Nothing public on fidelity |
| NN/g, *A downside of fake copy* · [html.to.design](https://html.to.design/docs/) | Fake copy hides what real content does; a running app's pages imported into a design, per viewport and theme |
| [Brad Frost, interface inventory](https://bradfrost.com/blog/post/conducting-an-interface-inventory/) · Primer · Polaris migrations | Every pattern of every screen captured before a redesign; a new pattern rolled out with codemods and a list of what is left by hand |

## Agents in parallel

| Source | What it says |
|---|---|
| [Anthropic, multi-agent research](https://www.anthropic.com/engineering/multi-agent-research-system) | A brief has an objective, an output format, tools and boundaries, or agents duplicate and leave gaps; coding parallelizes less than research |
| [Claude Code agent teams](https://code.claude.com/docs/en/agent-teams) · Cursor 2.0 | Three to five workers, each owning other files, in its own worktree; same-file edits overwrite |
| [Cognition](https://cognition.ai/blog/dont-build-multi-agents) | Actions carry implicit decisions: two agents drew two visual styles. Share decisions first |
| [Anthropic, C compiler](https://www.anthropic.com/engineering/building-c-compiler) | On one shared task, sixteen agents overwrote each other until the work was split by file |

**Gap**: no source names the shared part first; Cognition's principle is the closest. A worktree
branches from the default branch, so a worker starts from the shared commit only when told.
