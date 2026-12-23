---
title: Market
description: How market documents are written — outside facts that expire
owner: Kevin
version: "1.37"
updated: "2026-12-23"
---

**Market holds what we measured outside**: competitors, tools, market size, studies, prices others
charge, and **the prices of the providers the product runs on**, which `architect` costs its options with. **Business holds what we decided.** The difference matters because outside facts expire:
a market document carries the date it was surveyed and is reviewed when it goes stale.

| Document | ID | Holds |
|---|---|---|
| [The landscape](landscape.md) | `MKT-01` | The methods and tools around OpenPEDD, and where it stands |
| [How tools onboard a project](onboarding.md) | `MKT-02` | How others start on a new or existing project, and detect its stack |
| [Delivery and in-product help](delivery.md) | `MKT-03` | Guided help, flags, releases and testing tools |
| [Agent setups and AI review](agent-tooling.md) | `MKT-04` | Tools that configure coding agents and review their changes with AI |
| [Trackers driven by git](trackers.md) | `MKT-05` | What a tracker moves on its own from pull requests, and how it marks duplicates |
| [Component catalogs for agents](component-catalogs.md) | `MKT-06` | How a product's components reach agents, and what Reclee's first catalog found |
| [Asking and landing](asking-and-landing.md) | `MKT-07` | How tools ask the person, and how merge queues order and land parallel PRs |
| [Guided definition](guided-definition.md) | `MKT-08` | How tools ask a person what they want built, when they stop asking, and how they end |
| [Code maps for agents](code-maps.md) | `MKT-09` | How tools give an agent a map of the repo, and when they rebuild it |
| [Monorepos for a product and its sites](monorepos.md) | `MKT-10` | One repo with the app, its sites and a shared design system, each deployed apart |
| [Mapping a business](business-mapping.md) | `MKT-11` | How an organization is mapped as it is and as it will be, and who approves it |
| [Views generated from a model](view-generation.md) | `MKT-12` | How tools draw architecture, decisions, entities and permissions from one source, and which check for loose items |
| [Weighing and completeness](weighing.md) | `MKT-13` | How tools weigh what to ask and what an agent assumed, check nothing went unrecorded, and list their skills |
| [How the industry defines each model](modeling-standards.md) | `MKT-14` | Entities, state machines, use cases and activities, as the ER model and UML define them |
| [How the industry models a business](business-models.md) | `MKT-15` | Processes as-is and to-be, the organization chart and the business glossary |
| [How a business is analyzed](analysis-order.md) | `MKT-16` | The order and the levels of analyzing a business, and the kinds of business use case |
| [Domain labels per language](domain-labels.md) | `MKT-17` | How frameworks keep one name in code and show it in each language |
| [How the industry writes qualities and risks](quality-and-risk.md) | `MKT-18` | ISO/IEC 25010's product quality, and the risk register or RAID log |
| [How agents audit a codebase's security](security-audit.md) | `MKT-19` | Security review by agents, of a diff or a whole repository, the static analysis they call, and the OWASP standards |
| [Web platform guidance for agents](web-guidance.md) | `MKT-20` | How an agent is given current web practice and browser support |
| [How agents design and audit interfaces](interface-design.md) | `MKT-21` | The skills that give an agent design, UX and frontend instructions, the standards they read, and the tools that measure a rendered screen |
| [How agents drive a browser](agent-browsers.md) | `MKT-22` | The libraries, CLIs and MCP servers an agent opens, looks at and measures a running screen with |
| [How interface copy is written and checked](interface-copy.md) | `MKT-23` | What the content guides ask of buttons, links, errors and capitalization, the skills for UX writing, the copy linters, and the i18n rules strings follow |
| [How design systems build their foundations](design-foundations.md) | `MKT-24` | How the large systems build palettes and data-visualization colors, space and size their controls, set widths, and govern their components' lifecycle |
| [How product teams research with people](ux-research.md) | `MKT-25` | Which method answers which question, sample sizes, usability metrics, repositories, consent, AI in research, and the tools |
| [Conventions of a pnpm and Turborepo monorepo](monorepo-conventions.md) | `MKT-26` | Tasks, internal packages, shared configs, TypeScript, versions and lint, as the tools' own docs and examples do them |
| [How scaffolding tools get their template](template-delivery.md) | `MKT-27` | Bundled or fetched, tied to the tool's version or not, and what a project records for a later update |
| [Building a TypeScript library](typescript-build.md) | `MKT-28` | How a TypeScript library is compiled, run and published, and which tools keep up with TypeScript 7 |
| [Measuring effort](effort-measurement.md) | `MKT-29` | How tools count a person's hours, and how the industry sizes software by its functional pieces |
| [Team roles](team-roles.md) | `MKT-30` | How GOV.UK, the UK's digital roles framework, NN/g and practitioners define a product team's roles, from research to frontend, and who signs off what |
| [Editing, saving, the URL, forms, focus and conflicts](interaction-patterns.md) | `MKT-32` | How Atlassian, Primer, GOV.UK, the WAI-ARIA patterns, NN/g, Baymard, MDN, TanStack Router and Confluence handle edit in place, autosave, the URL, validation, focus and conflicts |
| [Writes and motion](writes-and-motion.md) | `MKT-31` | How React, TanStack Query, Apollo, SWR and NN/g handle optimistic updates, failure, undo and confirmation; how Material, Carbon, Atlassian, Polaris and Apple time and limit motion |
| [Brand guidelines and rebranding](brand-guidelines.md) | `MKT-33` | What real brand books hold, how brand strategy reaches a product, how Atlassian, Polaris, GOV.UK, Linear and Slack rebranded, and the legal and asset deliverables |
| [A brand an agent can read](brand-tools.md) | `MKT-34` | Agent skills and formats for brand (`DESIGN.md`, Anthropic's skills, Impeccable), Brandfetch and Frontify, color from a brand color, type licenses, the assets a brand ships and their checks |
| [Touch, gestures and the phone](touch-and-mobile.md) | `MKT-35` | How Apple, Material and Android, WCAG, Vaul, use-gesture, Ionic, Hoober, NN/g, MDN, WebKit and Playwright handle gestures and their thresholds, targets, the bottom bar, haptics, the phone's frame and testing touch |
| [Layout stability, design fidelity and agents in parallel](layout-stability.md) | `MKT-36` | Loading without jumps, comparing with a design, splitting a build among agents |
| [Drawers, their address and navigation motion](navigation-and-drawers.md) | `MKT-37` | A drawer or a page, an overlay's address, unsaved work, navigation motion |
| [Screens before requirements](screen-first.md) | `MKT-38` | How OOUX, story mapping, breadboards, IA and tree testing put screens or objects before requirements |
| [Branching, merging and commit messages](branching-and-merging.md) | `MKT-39` | Stacked pull requests, the merge method, commit message formats and protecting the base, as GitHub, the stack tools, Conventional Commits and its release tools, and trunk-based development do them |
| [Preview environments](preview-environments.md) | `MKT-40` | The preview each PR gets, as Vercel, Netlify, Render, Cloudflare Pages, Fly.io, Heroku and GitHub Environments make it, how Supabase, Neon and PlanetScale branch its data, and the traps |
| [Access scopes](access-scopes.md) | `MKT-41` | How far a role reaches: every row, a team's, one's own or none, and whose a row is, in Dataverse and HubSpot |
| [Writing and showing goals, roles and processes](goals-roles-processes.md) | `MKT-42` | Starting values and targets, one role that answers, how a process is discovered and confirmed, and how each is drawn |
| [Glossaries and business rules](glossary-and-rules.md) | `MKT-43` | What a term and a business rule carry, how names no longer used are handled, and what tools check alone |
| [Code checks and safeguards](code-checks.md) | `MKT-44` | What the fixed checks of a code review cost and allow, how a vulnerability is reported, and how a database is copied before a migration |
| [Definition status and architecture research](architecture-research.md) | `MKT-46` | How tools say what is left to define in a change, and how they research its architecture |
| [One place per datum](one-place-per-datum.md) | `MKT-45` | Actions apart from who may do them, modules against screens, where display formats live, and how tools detect what is written twice |

## How a market document is written

| Rule | Why |
|---|---|
| The `description` ends with `Surveyed <date>` | It is the fact that tells whether to trust it |
| Every figure names its source | An unsourced figure cannot be checked again |
| A reference read for an architecture decision records what it does, where it breaks (from its code and issues) and the date read | `architect` reads it once; the next feature does not read it again |
| A provider's price records the plan, the unit and the date | A cost computed from an undated price cannot be redone |
| It describes; it does not decide | A decision taken from it goes to Business, a module PRD or a `DEC`, citing the `MKT` |
| A change outside is recorded as a change | Here, unlike the rest of the spec, what changed outside is the content |
| Budget: 2,000 tokens | [`RULE-04`](../rules/writing.md#rule-04) |
