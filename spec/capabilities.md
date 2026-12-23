---
title: What OpenPEDD can do
description: Every capability, procedure and tool of the framework in one place, for whoever wants to use it
owner: Kevin
version: "2.15"
updated: "2026-12-23"
---

# What OpenPEDD can do

**Pre-release:** all of this is specified. What runs today is `pedd check`, `pedd view`, `pedd init`,
`pedd install`, `pedd draft`, `pedd affected`, `pedd compare`, `pedd status`, `pedd branch`, `pedd lock`, `pedd step`, `pedd time`, `pedd size` and `pedd pieces`. Each row points to where it is defined;
this page defines nothing. **The core keeps what someone reads to decide or a check uses to verify**
([`DEC-46`](decisions/DEC-46-lean-definition.md) · [`DEC-47`](decisions/DEC-47-lean-views.md) ·
[`DEC-48`](decisions/DEC-48-lean-cycle.md) · [`DEC-49`](decisions/DEC-49-lean-records.md) ·
[`DEC-50`](decisions/DEC-50-architect-and-locked-tests.md)).

## Capabilities

| You can | How | Where |
|---|---|---|
| Keep one source of truth for the whole product | Product → Module → PRD → Requirement, with stable IDs | [Domain](foundations/domain/index.md) |
| Know every item of a definition and where it lives | The 19 items and 2 records in four parts, from the goal to the integrations, what each needs first and when it is done | [Map of a definition](foundations/architecture/definition-map.md) |
| Know whether the definition says what the code does | `pedd compare`: tables, actions, routes and names of keys; and what is left for an agent or a person | [The definition against the code](foundations/architecture/comparison.md) |
| Know what is left to define, and what comes next | `pedd status` for the product, `pedd status DEV-nnn` for a development: each item settled or open, and the next step. Architecture opens last | [The definition checklist](foundations/architecture/checklist.md) |
| Choose an architecture with its reasons | `/architect-research`: the needs, from what was defined; two to four options for each choice, with sources; one recommendation, which the team confirms | [architect](modules/architect/prd.md#research) |
| Know what a change reaches | `pedd affected`: from what the branch changed, each element that uses it and nobody looked at; `--branches`, where it crosses another | [The development cycle](foundations/architecture/development.md) |
| Know when a process or a flow needs a diagram | An activity for a process with hand-offs, decisions, loops or money; a sequence for a flow with outside services or anything asynchronous. `architect` proposes it and `pedd check` warns on a flow that needs one and has none | [When a diagram is drawn](foundations/architecture/definition-map.md#when-a-diagram-is-drawn) |
| Keep the client out of the how | `specify` talks in the client's words; `architect` runs with the team only when the change has an outside service, something asynchronous, a new entity or a tighter `NFR` | [architect](modules/architect/prd.md#when-it-runs) |
| Write a PRD with only what is read | Frame, flows, functional and non-functional requirements, criteria, permissions; contracts and variations when they apply | [Modules](modules/README.md#the-sections-of-a-prd-in-order) |
| See the spec as maps | `pedd view`: entities and their states, each process in swimlanes, each integration's sequence, security, context, each PRD, the glossary and where the work stands | [views](modules/views/prd.md) |
| Cut the modules from the screens | Before any PRD, the screen map: section, screen, module, tabs, permission, where each role lands; each role's day walked through it, and the client clicks it on a prototype of the shell. One screen, one module; one tab, one PRD; `pedd check` crosses the map with the modules | [`DEC-54`](decisions/DEC-54-screen-map-before-prds.md), [screen map](foundations/architecture/screens.md) |
| Run CI's checks before pushing | `pedd init` installs a pre-push hook that runs `pedd check` against the base, and keeps text in LF | [`DEC-54`](decisions/DEC-54-screen-map-before-prds.md) |
| Catch what is left unconnected | `pedd check` fails on an entity no module uses, a requirement no flow carries, an ID defined nowhere | [Loose items](modules/views/prd.md#loose-items) |
| Know a criterion is proved | `pedd check` fails on a criterion of a requirement being built with no test named with its ID | [`RULE-17`](foundations/rules/cycle.md#rule-17) |
| Let agents work without bending the spec unseen | Every spec edit is listed in the pull request's `Spec` section, read before the merge | [`RULE-10`](foundations/rules/cycle.md#rule-10) |
| Map a client's business before designing its system | `/specify --business`: how the organization works today and will work with the system, approved by the client | [Business mode](modules/map/prd.md#business-mode) |
| Bring an existing product in | `/specify --map`: foundations and module index first, each PRD as it is needed | [map](modules/map/prd.md) |
| Let a client define what they want, in a conversation | `/specify-interview`: asks only what is missing, ends with a summary to confirm | [Guided definition](foundations/architecture/definition.md) |
| Know when a request can be taken, and keep what a client would like | Five answers make it ready; ideas go in `open/ideas.md` | [A ready request](foundations/architecture/requests.md#ready) |
| Turn a client's request into work at once | Once agreed, it brings one development or several, each with its branch and its definition; until then the repo knows nothing of it | [A request](foundations/architecture/requests.md) |
| Know how many hours of people each stage and piece takes | `pedd step` and `pedd time`: by stage, person, role, piece kind and credit, from the messages each person typed, never their words | [Human time](foundations/domain/trace-event.md#human-time) |
| Know how large a product or a change is | `pedd size`: use case points, from each flow's steps, other paths and sequence; `--against` counts only what a change touches | [Use Cases](foundations/architecture/items/use-cases.md#size) |
| Know which piece of the framework to keep, improve or remove | Each by the rule of its kind: frequent by use, insurance by drills, reference by who reads it; `pedd pieces` | [Reviewing the framework](foundations/architecture/framework-review.md) |
| Say who holds each role of the team, and have the definition and the merge approved by its roles | `workspace.yaml` `team` | [The team](modules/workspace/team.md) |
| Start from zero | `pedd init` | [Workspace](modules/workspace/prd.md) |
| Start a product as one monorepo | `spec/`, the app, the landing, the docs and the help, sharing one design system and one i18n package | [Workspace repos](foundations/architecture/workspace.md) |
| Have the AI reviewed by something other than itself | Three judges, each in another session and model | [Judge](foundations/domain/judge.md) |
| Review by lens, with few false alarms | Hunters in parallel, one per lens; each serious finding must survive a refuter | [Reviewing a change](foundations/architecture/review.md) |
| Review all the code, not only a change (*specified*) | Fixed checks, then AI, for vulnerabilities and improvements; the last report stays in the spec | [Code review](foundations/architecture/code-review.md) |
| Design with the real brand | A mockup in code, with real components and every state | [design](modules/design/prd.md) |
| Define the brand before any PRD | Asked right after the business context: extracted from what the client has, made (a brief, two or three directions to pick from, a wordmark when there is no logo), or `pending` on purpose | [`DEC-52`](decisions/DEC-52-brand-before-prds.md) |
| Create a brand, or rebrand | `/brand`: the promise and traits from the business, directions side by side, the logo, palette, type and icons in `packages/brand` with `brand-check` green, the guidelines a person reads; a rebrand audited touchpoint by touchpoint and shipped behind an opt-in | [The brand](modules/design/brand.md) |
| Build or extend the design system | `/design-brand`: tokens, scales, themes with every contrast pair tested, the first components, `DESIGN.md` and the voice | [design](modules/design/system.md#when-each-runs) |
| Research with the people who use the product | `/design-research`: interviews, tree tests, usability tests | [Research with people](foundations/architecture/research.md) |
| Measure every screen | Every screen in every state, role, width and theme, with axe and the keyboard | [Measuring screens](foundations/architecture/screen-checks.md) |
| Document and audit the components a product has | `/design-catalog` · `/design-audit` | [The design system](modules/design/system.md#the-catalog) |
| Define what is acceptable before code exists | Tests written red from the criteria in `build·tests`, locked with `pedd lock`; the session that writes the code cannot change them | [build](modules/build/prd.md) |
| Prove who can do what | A role × action matrix, allowed and denied, down to the database | [Testing](foundations/architecture/testing.md#permissions) |
| Test features built on AI | Evals over a golden set, with a threshold | [Testing](foundations/architecture/testing.md#features-with-ai) |
| Ship code hidden and launch it later | A flag, through OpenFeature | [Feature flags](foundations/architecture/flags.md) |
| Recover from a bad release | Flag off, rollback, or `fix --urgent`, in that order | [Release](foundations/architecture/release.md#when-production-breaks) |

## Optional, if the project has it

| Capability | Turned on with |
|---|---|
| `publish`: Help Center, API Reference, Release Notes, Walkthroughs | `publish` in `workspace.yaml` ([publish](modules/publish/prd.md)) |
| `measure`: the PRD's metric on its review date | `measure` in `workspace.yaml` ([measure](modules/measure/prd.md)) |
| Market and marketing documents | `foundations/market/`, `foundations/marketing/` |
| Languages besides English | `locales`; each name's label per locale in the Glossary ([`DEC-33`](decisions/DEC-33-names-per-locale.md)) |
| A staging environment · Feature flags · Row-level security tests · Evals · Mutation testing | `environments`, `tools` |
| A private spec on top of a public one | `references` |

## Procedures

The cycle, in order ([cycle](modules/cycle/prd.md)):

| # | Stage | Mode | Leaves |
|---|---|---|---|
| 1 | [specify](modules/specify/prd.md) | Interactive, with the client | The PRD or its edit; `--map` and `--business` read what exists |
| 2 | [architect](modules/architect/prd.md) | Interactive, with the team; only when needed | `ADR`s, sequences, the data model |
| 3 | [design](modules/design/prd.md) | Interactive | Screens in code, every state |
| 4 | [build](modules/build/prd.md) | Delegated, two sessions | `build·tests`: tasks and red tests, locked; `build·code`: the code, one task per session |
| 5 | [verify](modules/verify/prd.md) | Delegated, then human | Findings in the pull request; a person merges |

Each change runs only what applies to it ([tracks](modules/tracks/prd.md)):

| Track | For |
|---|---|
| `full` | Anything that changes the spec |
| `fix` | A bug the spec already covered; `--urgent` deploys first and verifies after |
| `chore` | Technical work with no product ID |

One branch and one pull request per change ([Branches](foundations/architecture/branches.md)).

## Tools

### CLI

| Command | Does |
|---|---|
| `pedd init` | Onboards a project |
| `pedd install` | Sets up whoever clones the project |
| `pedd update` | Refreshes the framework's files; `--dry-run` previews |
| `pedd doctor` | What the project has and lacks |
| `pedd check` | Runs the checks: frontmatter, links, size (a warning), status, criteria with their tests, locked tests, loose items, the screen map against the modules; as warnings, a flow that needs a sequence and has none, an item of the definition written before what it needs first, and what the goal, the roles and the processes still lack; fails when those contradict each other |
| `pedd lock` | Locks the test files that name a criterion in `tests.lock`, at the end of `build·tests` |
| `pedd view` | The spec as maps; `<kind> <id>` scopes it, `--watch`, `--format mermaid`, `--locale` |
| `pedd draft tables` · `pedd draft entities` | The table of each entity that has none, and the entity of each table that is none, for a person to review ([the drafts](modules/views/data-model.md#the-drafts)) |
| `pedd affected` | What this branch changed in the definition, the kind of development it is, and what is left to review ([the cycle](foundations/architecture/development.md)) |
| `pedd compare` | Where the definition and the code differ, item by item, and what an agent or a person must look at ([ARCH-36](foundations/architecture/comparison.md)) |
| `pedd status` · `pedd status DEV-nnn` | Where the definition of the product, or of a development, stands, item by item, and the next step; requirements by status, criteria without a test |
| `pedd branch` | Creates a change's branch from the right base |
| `pedd step start <stage>` · `deliver` · `pass` · `reject` | A step's clock, stamped by the tool ([steps](foundations/domain/trace-event.md#steps)) |
| `pedd pieces` · `pedd pieces drill` | Each piece's uses, rounds and drills, and what they read as; records a drill ([reviewing the framework](foundations/architecture/framework-review.md)) |
| `pedd size` | The use case points of the product, or with `--against` of a change ([size](foundations/architecture/items/use-cases.md#size)) |
| `pedd time` | Hours of people by stage, person, role, piece kind and credit ([human time](foundations/domain/trace-event.md#human-time)) |

### Skills

Installed by `pedd init`, or without the CLI with `npx skills add openpedd/openpedd`. Others publish
theirs as [extensions](foundations/business/open-core.md#extensions).

| Stage | Skills |
|---|---|
| `specify` | `/specify` · `/specify-interview` · `/specify-flow` · `/specify-story` · `/specify-define` · `/specify-fix-doc` · `/idea` |
| `architect` | `/architect` · `/architect-research` · `/architect-adr` |
| `design` | `/design` · `/design-inventory` · `/design-variants` · `/design-complete` · `/design-close` · `/brand` · `/design-brand` · `/design-catalog` · `/design-audit` · `/design-research` |
| `build` | `/build-tests` · `/build` · `/build-batch` · `/build-findings` |
| `verify` | `/verify` |

### Judges

| Stage | Judge | Checks |
|---|---|---|
| `specify` | `spec-judge` | Nothing left to guess; every requirement complete, with its criteria |
| `design` | `design-judge` | Coverage, heuristics, accessibility, behavior in the browser |
| `verify` | `verify-judge`, one per lens, with its refuter | The product against the spec, by lens; each serious finding must survive a refutation |

### MCP

`search_spec` · `get_doc` · `resolve_id` · `list_ids` · `get_context_for`. What each returns is in
[Skills, agents and tools](foundations/architecture/agents.md#mcp-tools).

## Free and paid

The framework is free: everything above, run when you ask. **OpenPEDD Cloud** watches for you, all the
time and across systems: sync, live dashboard, views live per product, and the way back from the tracker
([Open core](foundations/business/open-core.md)).
