---
name: design
description: Run the design stage of an OpenPEDD change. Turns the approved flows, requirements and copy into screens built in code with the product's own components, in every state each screen can reach, then closes them (mobile, skeletons, writes, refactor, copy, the whole product against the base) and leaves the deltas for design-merge. Use when a change with screens reaches design ("design DEV-044", "diseñá las pantallas", "/design"), when someone asks which design skill or reference a UI task needs, or before building any screen in a project that uses OpenPEDD. Each step is its own skill; this one keeps their order, their preconditions and what each reads.
---

<!-- Source: OpenPEDD spec design PRD v1.20, ARCH-26 v1.1, RULE-32 v1.0, RULE-33 v1.0, ARCH-14 v1.4, ARCH-25 v1.6, ARCH-31 v1.1, ARCH-28 v1.0, RULE-42 to RULE-53 v1.0, ARCH-29 v1.0, MKT-23 v1.0, DEC-37 v1.0, DEC-74 v1.0 and DEC-80 v1.0. Change those first, then this file. -->

# Design: the stage

You run the design stage of one change. **The steps are skills, run in order, each only once the one
before it delivered.** When `pedd` runs the stage it launches each step itself: then you are only the
step it launched, and you follow that step's skill (RULE-24).

## Before the first step

1. **The branch.** Work on the change branch, cut by `pedd branch change` when the change started: the design's commits go on it (DEC-48). Never cut a branch yourself; without `pedd`, say so in the report. **Work with no change** (a small request, an audit asked for alone): the person's words are the scope, and the evidence and reports go in `design-runs/<YYYY-MM-DD>-<name>/` at the project's root, the request named in each header (ARCH-25).
2. **The pack, and nothing else**: the flows, `FR`s, screens and copy in scope; the `Brand System` and its component catalog (through the Storybook MCP when it runs, or `node <design skill>/scripts/scan-pieces.ts --list` when it does not: list the components before you draw or code anything); `Voice & Tone`; the `Glossary`; `Roles & Permissions`; `Quality Standards`; the `Test Data`; the area's `ARCH` documents as they stand on the architecture branch.
3. **No `Brand System`, no screens.** A product with screens and no `Brand System` gets a branding change first: run `/brand`, then `/design-brand`, not this stage. **Components that exist but no agent can read** (`scan-pieces --list` shows pieces with no docblock or story): run `/design-catalog` first.
4. **Read the code before deciding anything about it.** Every claim about what exists names the file that proves it (RULE-21): the component, the route, the token file.

## The steps

| # | Step | Skill | Starts when | Delivers |
|---|---|---|---|---|
| 1 | Walk what exists against the sources | This one, below | The pack is read and the product runs locally with a test user | The gap table, answered by the person in one reply |
| 2 | Inventory every screen and state | `/design-inventory` | The gaps are answered | The screen × state matrix, in the change's issue |
| 3–5 | Big pieces, the seam, the options | `/design-variants` | The inventory is in the change's issue | The seam; two or three options for the key screens **in Claude Design**, desk and phone |
| 6 | The person picks, then it is built | The person, with you; `/design-variants` builds the winner | The canvas is shared | The winner in code with the catalog's pieces; one commit per round of adjustments |
| 6b | Test with people | `/design-research` | The change brings a new flow (a usability test of the winner) or a new navigation (a tree test) | The study's record; findings with evidence, as deltas or back to the winner |
| 7–8 | Complete the winner | `/design-complete` | A winner is picked | Every state of the inventory, reachable from the development menu |
| 9 | Closing passes | `/design-close` | Every state is reachable | Mobile, skeletons and inline states, writes, refactor, copy, improvements, in that order, and the whole product against the base |
| — | Judge | The `design-judge` agent, in another session | The closing passes delivered | Green, or interface findings |
| 10–13 | Deltas, the PR's `Spec` section, next step | This one, below | The judge is green | `proposal` deltas, listed in the PR's `Spec` section; design's notes in the change's issue closed with what is done and what is not |

**Step 1, walking what exists.** Open each screen the scope touches and compare it, screen by
screen, with the PRD and any reference. One row per gap, with your proposal. Two sources that
contradict each other are asked about before building, in the same sheet (RULE-26).

**Every round, as it happens** (DEC-80). A change the person asks for on a screen is not done until, in the same commit:

| What changed | Is written in |
|---|---|
| What the product does: an action, a field, a step, a rule | The `FR` it adds, changes or withdraws, with its criterion |
| How well it does it: speed, access by keyboard or touch, tone | An `NFR`, unless `Quality Standards` already says it |
| **A state**: new, renamed, gone, or reached another way | The entity's `States` and `Transitions`, with the action that fires it; its name on screen, in the `Glossary`. The state diagrams are drawn from there. For each state, also what can be done while in it |
| Any of them, and what is looks only | One line in the definition's `## What the design changed`: the change, and where it went |

Tell the person in a line what was written, by what it says and not by its ID (RULE-20).

**Steps 10 to 13.** Everything the design changed in what the PRD says (a step too many, a missing
field, a state that was not there, copy that does not work) is a `proposal` delta with its reason. A
color is not a delta; a change to what a `FR` says is. A new token, pattern or catalog piece is a
delta to the `Brand System` (RULE-33). The PR's `Spec` section is what the person reads before the merge.

## What to read for each question

The references hold the specialized knowledge. Load only the one the question needs: each step's
skill names its own.

| The question | Read |
|---|---|
| Which states a screen can reach, and how each is designed | [references/states.md](references/states.md) |
| How a kind of screen is laid out: list, detail, form, settings, dashboard, onboarding, landing | [references/screens.md](references/screens.md) |
| How a palette is built, each step's job, status and data-visualization colors | [references/color.md](references/color.md) |
| Hierarchy, type, spacing named by use, sizing controls, widths, grid, color, density, surfaces, icons, motion | [references/visual.md](references/visual.md) |
| Whether it is usable: heuristics, interaction laws, forms, errors, feedback, friction | [references/usability.md](references/usability.md) |
| WCAG 2.2 AA: what to build in, and how to check it | [references/accessibility.md](references/accessibility.md) |
| Widths, reflow, long text, touch | [references/responsive.md](references/responsive.md) |
| Gestures, the phone's frame, the keyboard, the installed app | [references/touch.md](references/touch.md) |
| Tokens, scales, themes, a new component and its variants, a component's life (experimental, stable, deprecated) | [references/tokens.md](references/tokens.md) |
| Component boundaries, data, state, forms, errors and performance in code | [references/frontend.md](references/frontend.md) |
| The words on screen: buttons, links, labels, errors, empty states, confirmations, and copy that survives translation | [references/copy.md](references/copy.md) |
| Whether something is a finding, how severe it is, and how to report it | [references/findings.md](references/findings.md) |

## Seeing and measuring

**`<design skill>`, in every skill and in the judge, is the folder of this `SKILL.md`**: `.claude/skills/design`
once installed (`pedd install`, or `pedd install --link --from <checkout>` to try work not merged
yet); `$PEDD_SKILLS/design` when the skills are read from a checkout. Run every command from the
project's root, where Playwright is installed.

| Tool | Does | Run |
|---|---|---|
| [scripts/scan-styles.ts](scripts/scan-styles.ts) | Reads the code: values outside the tokens, inline styles, class sets repeated across files, and the census of values in use | `node <design skill>/scripts/scan-styles.ts <dir>` |
| [scripts/scan-pieces.ts](scripts/scan-pieces.ts) | **The catalog, read from the code**: every component `packages/ui` exports, with its docblock (`--list`), and the pieces an agent cannot pick well: no docblock, no story, no docblock above the stories' meta; and, over what you touched, the catalog pieces used, local components that look like one (`InboxEmptyState` next to `EmptyState`, a `ConversationTable` next to the product's grid) and raw elements where the catalog has the piece | `node <design skill>/scripts/scan-pieces.ts --list`, then `node <design skill>/scripts/scan-pieces.ts <files>` |
| [scripts/token-contrast.ts](scripts/token-contrast.ts) | **Contrast at the token level**: every pair that meets on screen, as the `Brand System`'s roles declare them (`--pairs`), or by the naming convention when it declares none, in every theme, from the CSS variables (`color-mix` included) or the DTCG files; `--fail` makes it a test; `--baseline` the base's `--json` output, so only a pair new or worse fails | `node <design skill>/scripts/token-contrast.ts <globals.css> --pairs <the Brand System's roles> --fail` |
| [scripts/scan-copy.ts](scripts/scan-copy.ts) | Reads the base locale's messages: generic buttons and links, errors with no way out, system words, blame, plurals with no rule, joined strings, mixed capitalization, names the `Glossary` retired | `node <design skill>/scripts/scan-copy.ts packages/i18n --glossary <spec>/foundations/glossary.md` |
| The copy detector | Blocks of code copied across files | `npx jscpd@5.4.3 --min-tokens 50 --reporters console <dirs>` |
| [scripts/axe-stories.ts](scripts/axe-stories.ts) | The catalog's stories with axe, from a static Storybook build, in each set of globals the catalog switches (its theme, a scheme of its own), for a project with no story test runner | `node <design skill>/scripts/axe-stories.ts <storybook-static> --globals theme:light --globals theme:dark` |
| [scripts/plan-from-routes.ts](scripts/plan-from-routes.ts) | A first `design-sweep.json` from a Next app's routes, each in its default state: the whole product, to compare against the base | `node <design skill>/scripts/plan-from-routes.ts apps/app --out apps/app/design-sweep.json` |
| [scripts/page-check.js](scripts/page-check.js) | Measures the rendered page: overflow, clipping, targets under 24 px, unnamed controls, unlabelled fields, contrast, headings, and every layout shift with what moved | Evaluated in the page, by the sweep or by the browser below |
| [scripts/sweep.ts](scripts/sweep.ts) | **Opens every screen in every state, role, width and theme** through the development menu's URL contract: a screenshot, `page-check` and axe at each; a slow load per width, frame by frame, with the loading screen beside the loaded one; the watched actions (a tab, a detail from its list, Back), frame by frame, with how each screen entered; each drawer from its screen and its address, Back, saving, asking, permissions; the pages a drawer replaced; each screen against its design's board; `--content`, each screen's content for the design's templates; a keyboard walk; the plan's high-contrast modes (forced colors, more contrast); the plan's actions (hover, open, fill, a write failing) with what each must show; and, with `--baseline`, every screenshot and its accessibility tree against the base's. Writes `results.json` and the measured columns of the closing checklist | `node <design skill>/scripts/sweep.ts apps/app/design-sweep.json [--only <screens>] [--baseline <dir>]` |
| The Playwright CLI and its skill | **Looking and acting by hand**: hover, open a menu, walk the keyboard, fill a form, make a write fail, take a screenshot. It ships with Playwright 1.59 and later, and costs fewer tokens than its MCP | `npx playwright cli install --skills` once; then `npx playwright cli open <url> --browser chromium`, `snapshot`, `press Tab`, `screenshot` |

**Setup, once per project**, with the package manager the lockfile names: `pnpm add -D -w`, `yarn add
-D` or `npm i -D` of `playwright @axe-core/playwright`, then `npx playwright install chromium`. Add
`.playwright-cli/` to `.gitignore`: the CLI keeps its sessions there. The sweep writes to a temporary
folder unless `--out` says where. Without a browser, every check that needs one is reported as not
run (RULE-22).

**Look at what you built.** Read the sweep's screenshots, not only its numbers: the squint test, the
same pattern side by side, what a person sees first. The numbers say what broke; the screenshots say
whether it reads right. `/design-close` delivers both as **the closing checklist**, one row per
screen, each cell with its evidence; the judge runs it again.

## The principles

They hold in every step. When two pull apart, the one higher in the table wins.

| Principle | When deciding, it means | Source |
|---|---|---|
| The project's stack and conventions win | `Architecture Rules` and the patterns already in the code win over any reference here | RULE-21 |
| Designed before it is coded | Every new or improved screen is designed in Claude Design and picked there before any code; without Claude Design, the agent says so and designs in code. **The canvas is never evidence**: what is measured is the browser, so the canvas's own "do not verify" holds for the drawing, never for the screen | design PRD, step 5 |
| The spec keeps up with the screen | A change made on the mockup is written in its requirement, and a state in its entity, in the same round | DEC-80 |
| Every state it can reach | A screen is not done in its ideal state: empty, partial, error and no permission are designed too | RULE-32 |
| It holds still | The loading state is the loaded one at its size, drawn by the same components; the bars are decided before paint; a tap answers at once; the list only grows down | RULE-48, RULE-49, [frontend.md](references/frontend.md#holding-still) |
| A drawer before a page; navigation shows where it went | Creating or editing what belongs to a screen is a drawer over it, with its address; a page only for long work or a list that grows. A detail enters from the right, Back from the left, a destination rises; the first load does not move | RULE-51 to RULE-53, [frontend.md](references/frontend.md#drawers-and-motion) |
| A style is the whole product's | Drawn from every screen's real content, listed route by route before code, built on all of them, and compared with its design screen by screen | RULE-50, [the style](../../spec/modules/design/style.md) |
| Made of the product's system | Search the catalog and the code before drawing a piece; then the chosen library, then open source, and build it last. From open source on, the person chooses among two or three ([the order](../design-variants/SKILL.md#a-piece-the-catalog-lacks)). A value outside the tokens or a piece outside the catalog enters as a delta that says why none fits | RULE-33, DEC-74 |
| A write answers at once | Optimistic when the result is predictable; otherwise the control is busy in its place. A failed write goes back, keeps what was typed, and says so with Retry. Undo for the routine, a confirmation for what cannot go back | RULE-34, [frontend.md](references/frontend.md) |
| Interaction that keeps the person's work | An edit in place shows it is editable and Escape gives back what was there; the save state always shown; filters, sort and page in the URL; a form checks when the person is done and keeps what was typed; focus never falls to the page; a stale write is never applied in silence | RULE-36 to RULE-41, [frontend.md](references/frontend.md#editing-the-url-and-focus) |
| Motion explains a change | From tokens, 100 to 300 ms, only `transform` and `opacity`, none on what repeats, a fade under reduced motion | RULE-35, [visual.md](references/visual.md#motion) |
| A phone is used with one thumb | Every gesture repeats a visible control, follows the finger and springs back short of its threshold; Undo instead of a confirmation; the primary action at the bottom, targets 44 px with a finger, the safe areas and the keyboard kept clear | RULE-42 to RULE-47, [touch.md](references/touch.md) |
| Usability over looks | When a visual choice costs a task (less contrast, a hidden label, a smaller target, a gesture with no alternative), the task wins | WCAG 2.2, Nielsen |
| Accessible as it is built | Each option is built keyboard-operable, labelled and with contrast from the start. The closing passes check it; they do not retrofit it | [accessibility.md](references/accessibility.md) |
| Decoration earns its place | A border, shadow, gradient, icon or animation separates, groups, ranks or signals a state. One that does none of these goes | [visual.md](references/visual.md) |
| One abstraction per two real uses | A piece is extracted only when it has two real uses, never in advance | Closing pass 4 |

## Never

- Change the spec out of sight. Every change to it is a `proposal` delta (RULE-10), written in its round, never kept for the end.
- Code a new or improved screen before its design was picked in Claude Design.
- Design only the screen with data, or judge a screen by its screenshot alone.
- Invent data. The mockup runs on the `Test Data`, through the seam.
- Review your own output as the judge. `design-judge` runs in another session (RULE-12).
- Act on an improvement nobody asked for: list it at the end of your report (RULE-25).
