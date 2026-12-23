---
title: Glossary
description: What each thing is called, and the names no longer used
owner: Kevin
version: "1.46"
updated: "2026-12-23"
---

Every name used in the framework, with the one way to write it. Definitions live in the domain;
this page only names ([`RULE-01`](rules/writing.md#rule-01)).

## The product

| Name | Is | Defined in |
|---|---|---|
| **Product Engineering Driven Development** (PEDD) | The methodology | [`BIZ-01`](business/problem.md) |
| **OpenPEDD** | The open framework | [`BIZ-04`](business/open-core.md) |
| **OpenPEDD Cloud** | The paid plan | [`BIZ-04`](business/open-core.md) |
| `pedd init` · `pedd doctor` · `pedd update` · `pedd install` | Onboarding, what each stage lacks, refreshing the framework's files, setting up after cloning | [workspace](../modules/workspace/prd.md) |
| Walkthrough | How to do one thing, on the real screen, on request. Not a tour | [`ARCH-07`](architecture/walkthroughs.md) |
| Answer · Point · Take there · Act | The levels of help inside a product | [`ARCH-07`](architecture/walkthroughs.md) |
| Launch | The moment customers get a feature. Not the deploy | [`ARCH-08`](architecture/release.md) |
| `fix --urgent` | A `fix` for a production bug that cannot wait: deployed first, verified after | [tracks](../modules/tracks/prd.md) · [`ARCH-08`](architecture/release.md) |
| Level: `unit` · `integration` · `contract` · `e2e` · `eval` | Where a criterion is proved | [`ARCH-10`](architecture/testing.md) |
| `unmapped` | A module in the index with no PRD yet | [`ENT-21`](domain/module.md) |
| `pedd` | The CLI, and the short form of the name | [`ARCH-01`](architecture/overview.md) |
| Baseline · baseline gap | What every project starts with, versioned; what a product lacks against the current one | [Baseline](../modules/workspace/baseline.md) |
| Project template · `template/` | What `pedd init` installs, and what a project is copied from before the CLI exists | [workspace](../modules/workspace/baseline.md#the-project-template) |
| Monorepo · `mono` · `split` · `apps/` · `packages/ui` · `packages/i18n` | The default layout, and the split one for when a part must be apart | [`ARCH-03`](architecture/workspace.md) |
| `pedd view` · project view · `views.json` | A map of what a project's spec defines, one per kind, generated from its IDs, tables and links | [views](../modules/views/prd.md) · [`ARCH-22`](architecture/views.md) |
| Loose item | An item linked to nothing that governs it or that it governs; `pedd check` fails on it | [`RULE-27`](rules/writing.md#rule-27) |
| Extension · Cloud add-on | A skill outside the core, free; one OpenPEDD hosts or pays for, paid | [`BIZ-04`](business/open-core.md#extensions) |
| i18n · base locale · `locales` | Every text a person reads is a key; English is the base, other languages are locales | [`DEC-21`](../decisions/DEC-21-i18n-from-day-one.md) |
| Label · locale column (`en`, `es`) | What a name is called on screen in one language: a column of the project's Glossary, headed by the locale's code; the name stays in English | [`DEC-33`](../decisions/DEC-33-names-per-locale.md) |

## The hierarchy

| Name | Is | Defined in |
|---|---|---|
| **Product** | What one spec describes: Reclee, ZapCV, OpenPEDD | [`ENT-20`](domain/product.md) |
| **Module** | An area of the business that stands on its own: ATS, Talent pool | [`ENT-21`](domain/module.md) |
| **PRD** | Product Requirements Document: the document of a module. *Product* names the kind of requirements, not the scope | [`ENT-21`](domain/module.md) |
| **Requirement** · **Acceptance Criterion** | A row of a PRD | [`ENT-03`](domain/requirement.md) · [`ENT-04`](domain/acceptance-criterion.md) |
| **Business** · **Market** · **Marketing** | What we decided · what we measured outside · how we speak to people who do not know the product yet | [Business](business/README.md) · [Market](market/README.md) |

## The cycle

| Name | Is | Defined in |
|---|---|---|
| Stage: `specify` (`--map`, `--business`) · `design` · `build` · `verify`; optional `publish` · `measure` | One step of the cycle | [`ENT-10`](domain/stage.md) |
| Mode: `interactive` · `delegated` | How a stage runs | [`ENT-10`](domain/stage.md) |
| Step · human time · piece kind · trace event | The step clock, and one stamped step or typed message | [`ENT-23`](domain/trace-event.md#steps) |
| Track: `full` · `fix` · `chore` | The path of a change | [`ENT-11`](domain/track.md) |
| Change branch · base | The one branch of a change, and where it merges through one pull request; a task is a commit on it | [`ARCH-06`](architecture/branches.md) |
| `Spec` section | The part of a change's pull request that lists every edit to the spec, each with its reason; a person approves them at the merge | [`RULE-10`](rules/cycle.md#rule-10) |
| Undeclared assumption | One `verify` finds in the code that the `Spec` section does not list | [`ARCH-11`](architecture/pipeline.md#nothing-left-unrecorded) |
| Request | What someone asks for, before it is work: `draft`, `confirmed`, `agreed`, `declined`, `withdrawn` | [`ENT-25`](domain/request.md) |
| `requested` · `dropped` · `retired` | A change with only its definition; one dropped before approval, or retired after it | [`ENT-06`](domain/change.md) |
| `draft` · `confirmed` · `agreed` | A definition on its branch: being defined and confirmed, only in those from before `DEC-77`; taken by the builder and queued. `agreed` is not `accepted`, a requirement's status once merged | [`DEC-27`](../decisions/DEC-27-request-agreed.md) |
| Edit branch · `edit/` | One edit to an agreed request, merged into its branch by the builder | [`ARCH-21`](architecture/requests.md#edit-branch) |
| `@openpedd/reader` | The package that reads a spec, shared by the CLI and the Cloud | [`ARCH-20`](architecture/reader.md) |
| Business Map · business mode · product engineer | How a client's organization works today and with the system; `specify --business`, which draws it; the person who runs it | [map](../modules/map/prd.md#business-mode) |
| Business use case (`BUC`) · business actor · business worker · `core` · `supporting` · `management` | What the business does that yields a result of value to a business actor, outside it; `core` for an outside actor, `supporting` and `management` for itself; a business worker is a role inside that realizes it; `Includes` and `Extends` relate two of them | [`MKT-16`](market/analysis-order.md#a-business-use-case), [map](../modules/map/prd.md#business-mode) |
| Discovery · industry glossary | The pieces every client answers, in order, before any PRD; the words of an industry, researched once in `industries/` and linked by each project | [`DEC-30`](../decisions/DEC-30-discovery-before-prds.md) |
| Client stage | One of the five stages of the work with a client: industry, diagnosis, project, specification, construction; each read from the spec, its approvals in `foundations/business/stages.md` | [`DEC-31`](../decisions/DEC-31-client-stages.md) |
| Map of a definition | The 19 items and 2 records a product is defined with | [`ARCH-24`](architecture/definition-map.md) |
| Use case (`UC`) · use case point · `expected` · `counted` | What one person does with the system from start to end, or the system alone; the measure of its size; the size before its PRD, and the one its flow gives | [Use Cases](architecture/items/use-cases.md#size) |
| Branding change · rebrand | Writes the `Brand Guidelines`, then the `Brand System`, before the first screens; a rebrand changes them | [the brand](../modules/design/brand.md) |
| Ready request · idea | A request with its five answers, which can be taken · what someone would like, with no promise | [`ARCH-21`](architecture/requests.md#ready) · [`ENT-19`](domain/open-item.md) |
| Guided definition · minimum map · `/specify-interview` | A client's definition in a conversation; what each scope needs, item by item, with who answers it | [`ARCH-18`](architecture/definition.md) |
| `pedd branch` · `/branch` · branch check | The one way to create a work branch, and the CI check that refuses one cut from elsewhere | [`ARCH-06`](architecture/branches.md#creating-a-branch) |
| Chained change | A change cut from another change's branch while that one's PR is open; its PR targets it and is retargeted to the base when it merges | [`ARCH-06`](architecture/branches.md#a-chained-change) |
| Preview | A PR's last commit deployed on its own, with its own secrets and made-up data, where the person tries the feature before merging; destroyed with the PR | [`ARCH-08`](architecture/release.md#the-preview) |
| The change's issue | The change in the tracker: its tasks as a checklist, its stages' notes, its definition of done | [`ARCH-15`](architecture/tracker.md#the-issue) |
| Anchor line | The `Spec: DEV-nnn` line an issue carries, the key the tracker is searched by | [`ARCH-15`](architecture/tracker.md#created-once-by-one-hand) |
| `tests.lock` | The path and hash of each test written red at the start of `build`; the pipeline rejects a change to them | [build](../modules/build/prd.md) |
| Seam | The one file a mockup's data goes through; the start of `build` leaves its real version empty and its tasks fill it | [design](../modules/design/prd.md) |
| Closing passes · closing checklist | Mobile, skeletons and inline states, writes, refactor, copy, improvements, in that order; what they deliver, one row per screen, each cell with its evidence | [design](../modules/design/prd.md#closing-passes) |
| Screen state: `initial` · `loading` · `empty` · `partial` · `populated` · `error` · `success` · `busy` · `disabled` · `no-permission` · `no-quota` · `offline` | Each condition a screen can reach, designed and checked | [`RULE-32`](rules/interface.md#rule-32) |
| Development menu · URL contract · design sweep | The menu that opens every state in development; its URL parameters (`pedd-state`…); the script that opens every screen in every state, role, width and theme, planned in `design-sweep.json` | [design](../modules/design/prd.md) · [`ARCH-25`](architecture/screen-checks.md) |
| Ramp · step job · `experimental` · `stable` · `deprecated` | A hue's steps by lightness, each with one use; a catalog piece's status | [`DEC-38`](../decisions/DEC-38-design-foundations.md) |
| Definition checklist | What a product or a development has to define, each item settled or open, and the next step | [`ARCH-37`](architecture/checklist.md) |
| Research study · `discovery` · `benchmark` · `/design-research` | A study with the people who use the product, run by people; it finds problems or measures | [`ARCH-26`](architecture/research.md) |
| Interface finding | What a review or an audit of screens reports: where, the source it breaks, who it stops | [`ARCH-14`](architecture/review-lenses.md#interface-findings) |
| `/brand` · `/design-brand` · `/design-catalog` · `/design-audit` · `Audit Report` | Making the brand; building the design system; documenting its pieces; measuring the screens that exist; what the audit leaves | [design](../modules/design/system.md#when-each-runs) |
| Token tiers: primitive · semantic · component | Raw values; their roles, which code reads; a component's own decisions | [`ENT-02`](domain/foundation.md) |
| `assumption` · `deviation` | A product gap the AI filled · a requirement that could not be met as written; each an edit to the spec listed in the `Spec` section | [`RULE-13`](rules/cycle.md#rule-13) |
| The pull request's description · `verify`'s comment | What a person reads before merging | [verify](../modules/verify/prd.md) |
| `Judge` | The reviewer of a stage | [`ENT-12`](domain/judge.md) |
| Team role: `product-designer`… | Work done in a team; one holds several | [`ENT-24`](domain/team-role.md) |
| Lens · hunter · refuter | What one judge session looks at · a judge session on one lens · the session of `verify-judge` that tries to prove a finding wrong | [`ARCH-13`](architecture/review.md) |
| Review signals · `/approve` · `/pedd recheck` · `/pedd override` | What a person reads first on a PR · a person's approval · rerun the judges · let one commit through | [`ARCH-13`](architecture/review.md) |
| Code review · its report | The review of all the code that exists, by fixed checks and then by AI · `reports/code-review.md`, the last one | [`ARCH-32`](architecture/code-review.md) |
| Blocking · advisory | Whether a finding stops the change, decided by `pedd`, never by the judge | [`ARCH-13`](architecture/review.md) |
| `Context Pack` | What an agent reads | [`ENT-13`](domain/context-pack.md) |
| `Foundations` · `Derived Artifacts` · `Records` | The three kinds of objects | [`ENT-02`](domain/foundation.md) · [`ENT-15`](domain/derived-artifact.md) |
| Group · owner · scope · held in · acts on | An entity people belong to (an organization, a team) · whose the rows of a table are: `person`, a group, both, or `shared` · the rows a role does an action on: `yes`, `own unit`, `own` or `no` · where a role counts: `everywhere` or in a group · the tables an action reads or changes | [`ENT-02`](domain/foundation.md#owners-and-roles) |
| Derivation | A named step that completes an item from others | [`ARCH-34`](architecture/derivations.md) |
| Kind of development | What a development is, from a business change to a correction; its track says which stages run | [`ARCH-35`](architecture/development.md#kinds) |
| To review · no impact | An element that uses one that changed and nobody looked at · one looked at, with why nothing follows | [`ARCH-35`](architecture/development.md#propagation) |

## Inside a PRD

| Name | Is |
|---|---|
| `Main flow` · `Alternate flows` · `Exception flows` | The paths of a use case: to its goal · to the same goal another way · when something fails or is not allowed ([how they are written](../modules/README.md#use-case)) |
| `FR` · `NFR` | Functional and non-functional requirements ([`ENT-03`](domain/requirement.md)) |
| `AC`, in `Given / When / Then` | An acceptance criterion ([`ENT-04`](domain/acceptance-criterion.md)) |
| `Contract` | The interface of an action ([`ENT-05`](domain/contract.md)) |
| `Out of scope` | What is not built: the only section written in the negative |
| `Success metric`, with `baseline`, `target`, `review date` | The hypothesis of the PRD |
| `Variations` | Where the product works in more than one way: flag, plan, A/B |

## Requirement and PRD status

`draft` · `specified` · `designed` · `building` · `in_review` · `accepted` · `live` · `changing` · `deprecated`
([`ENT-03`](domain/requirement.md#lifecycle)).

## IDs

| Prefix | Is |
|---|---|
| `BIZ-nn` · `MKT-nn` · `MKG-nn` · `ENT-nn` · `RULE-nn` · `ARCH-nn` · `OBJ-nn` · `PRC-nn` · `BUC-nn` · `SEC-nn` · `INT-nn` · `EVT-nn` · `US-nn` | Foundations; `OBJ` is an objective of the goal, `PRC` a process of the `Business Map`, `US` one of its user stories, `BUC` one of its business use cases |
| `FR-<MOD>-nn` · `NFR-<MOD>-nn` · `FR-<MOD>-nn.ACn` | Requirements and criteria |
| `DEC-nn` · `ADR-nn` | Decisions |
| `Q-nn` | Open questions |
| `RSK-nn` | Risks, assumptions, dependencies and issues of a project |
| `DEV-nnn` | Developments, whatever their type; `CHG-nnn` in those made before ([`DEC-60`](../decisions/DEC-60-names-and-code.md)) |

Module codes: `CYC` cycle · `TRK` tracks · `WSP` workspace · `MAP` · `SPC` specify · `ARC` architect ·
`DSG` design · `PLN` plan · `BLD` build · `VRF` verify · `PUB` publish · `MSR` measure · `TRC` trace. `ACC` (accept) stays dead.

## The definition [#the-definition]

The formal names of [the map of a definition](architecture/definition-map.md), with their Spanish pair ([`DEC-57`](../decisions/DEC-57-items-and-records.md)).

| Name | `es` | Is |
|---|---|---|
| Item · Record · Part | Ítem · Registro · Parte | What stays alive; what is dated and never changes; one of the four groups |
| Business · Domain · Product · Architecture | Negocio · Dominio · Producto · Arquitectura | The four parts |
| Goal · Roles · Processes | Objetivo · Roles · Procesos | The items of Business |
| Glossary · Rules · Entities | Glosario · Reglas · Entidades | The items of Domain |
| General Requirements · Brand · Design System · Modules · Screens and Navigation · Permissions · PRD | Requisitos generales · Marca · Sistema de diseño · Módulos · Pantallas y navegación · Permisos · PRD | The items of Product |
| System Structure · Environments · Authentication · Data · Integrations | Estructura del sistema · Ambientes · Autenticación · Datos · Integraciones | The items of Architecture |
| Initial Assessment · Seed Data | Diagnóstico inicial · Carga inicial | The two records |
| `own unit` · `own` | De su unidad · Propio | The scopes of a permission between *all* and *none*; on screen, the unit shows the name the product gives it |
| Decision · Source · Transformation · Standard · View · Freshness | Decisión · Obtención · Transformación · Estandarización · Visualización · Vigencia | The six questions of an item |
| `unanswered` · `answered` · `verifiable` · `controlled` | sin respuesta · respondida · comprobable · controlada | The level of an answer, 0 to 3 |
| Objective · starting value · target | Objetivo específico · valor de partida · meta | What must be achieved, as a number on a date (`OBJ-nn`); how much it was before; how far it must get |
| Responsible · takes part · `outside` | Responsable · participa · externo | The one role that answers for a process; the others in it; who is in it and not of the business |
| `planned` · `current` | planificada · vigente | The version of a process approved and not proved yet; the one the work is done by |

## Names no longer used

| Old name | Now | Applies to |
|---|---|---|
| `CHG-nnn`, for new work · `group`, as a scope · *System*, as an item | `DEV-nnn` · `own unit` · *System Structure* ([`DEC-60`](../decisions/DEC-60-names-and-code.md)) | new work, a scope, an item |
| OpenSDD (working name) | OpenPEDD ([`DEC-01`](../decisions/DEC-01-name.md)) | always |
| `RF` · `RNF` | `FR` · `NFR` | always |
| `TR` (transversal rule) | `RULE` | an ID |
| `D` (decision) | `DEC` | an ID |
| as-is · to-be, as files and items | Initial Assessment, Processes ([`DEC-58`](../decisions/DEC-58-goal-roles-processes.md)) | that meaning |
| Level of a definition (fourteen of them) | Item, Record ([`DEC-57`](../decisions/DEC-57-items-and-records.md)) | that meaning |
| Especificación, Arquitectura, Diseño, Planificación, Desarrollo, Testing, Documentación | `specify`, `architect`, `design`, `plan`, `build`, `verify`, `publish` | that meaning |
| Testing (as a stage after development) | Tests are written red at the start of `build`; `verify` is the judge | that meaning |
| Changes (as a history) · `history/` · `history.jsonl` · History Entry | `git log`; the frontmatter's `version` stays; `changes/` holds a change's definition ([`DEC-49`](../decisions/DEC-49-lean-records.md)) | that meaning |
| Task branch · task PR · design, architecture and implementation branches | A commit on the change branch; one pull request per change ([`DEC-48`](../decisions/DEC-48-lean-cycle.md)) | that meaning |
| `map` · `architect` (and its modes) · `plan` · `accept` (stages) · mode `human` | `specify --map` and `--business`; an `ADR` inside `specify`; the start of `build`; the end of `verify` ([`DEC-48`](../decisions/DEC-48-lean-cycle.md)) | that meaning |
| `story` · `cover` · `hotfix` (tracks) · `hotfix/` branch | `full`; `full`; `fix --urgent`, on a `fix/` branch ([`DEC-48`](../decisions/DEC-48-lean-cycle.md)) | that meaning |
| Parent issue · sub-issue per stage · implementation PR | The change's one issue and its one PR ([`DEC-48`](../decisions/DEC-48-lean-cycle.md)) | that meaning |
| `cold-read-judge` · `prd-judge` · `confirm-judge` · `analyze-judge` · `map-judge` · `architecture-judge` · `freshness-judge` | `spec-judge`; the refuter of `verify-judge`; a check in `pedd check`; the last three, gone ([`DEC-48`](../decisions/DEC-48-lean-cycle.md)) | that meaning |
| Delta (`DLT-nnnn`) · delta type `proposal` · `finding` · decision `keep` · `change` · `reject` | An edit to the spec on the change branch, listed in the pull request's `Spec` section and approved at the merge ([`DEC-49`](../decisions/DEC-49-lean-records.md)) | that meaning |
| `Delta Report` · `Acceptance Report` · Merge Gate: `spec-approval` · `architecture-merge` · `design-merge` · `acceptance-merge` | The pull request's description and `verify`'s comment; approving the definition on it, and the merge after `verify` ([`DEC-49`](../decisions/DEC-49-lean-records.md)) | that meaning |
| Anchor · freshness (`fresh` · `stale` · `uncovered`) · `spec.lock` · trace link · chain · position · blocker · hotspot | Each criterion has a test named with its ID; `pedd check` fails on one with none ([`DEC-49`](../decisions/DEC-49-lean-records.md)) | that meaning |
| Code index · `pedd index` · `spec-graph.json` · sweep · weight · landing order · `pedd sweep` · `weigh` · `overlap` · `sync` · `land` · `trace` · `launch` | Gone; agents search the code ([`DEC-49`](../decisions/DEC-49-lean-records.md)) | that meaning |
| Camino feliz · alternativo · de excepción | `Main flow` · `Alternate flows` · `Exception flows` | that meaning |
| Finalizado (PRD status) | `live` | that meaning |
| En mejora (PRD status) | `changing` | that meaning |
| `designing` (status) | `specified` | that meaning |
| One repo per audience (default) | One monorepo ([`DEC-22`](../decisions/DEC-22-monorepo-default.md)) | that meaning |
| `ready` (status) | `designed`: `ready` read as launched, next to `live` | that meaning |
| `product/` (the folder of modules) | `modules/` | that meaning |
| Area (level above the PRD) | Module | that meaning |
| The landscape, as a Business document | `MKT-01`. Its old Business ID stays dead ([`RULE-03`](rules/writing.md#rule-03)) | that meaning |
