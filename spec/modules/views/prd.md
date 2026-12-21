---
title: views
description: pedd view — every project's spec drawn as maps, generated on every change, and the check that fails on what is loose
owner: Kevin
version: "1.20"
updated: "2026-12-21"
status: draft
---

# `views`

## Frame

Whoever builds, debugs or decides on a product asks *what does the spec say, and what is connected to
what*: which decisions shape this module, who may do this, which entity this flow moves. **`pedd view`
answers with maps, generated from the spec**, never drawn: every node is an ID, a table row or a link
already written, so the maps are as current as the last commit. It ends with the views open in the
browser and in `.pedd/view/`, and with `pedd check` red on whatever the change left loose.

The data of every view comes from `@openpedd/reader` ([`ARCH-22`](../../foundations/architecture/views.md)),
so the same views render locally and in OpenPEDD Cloud, which specifies its own screen
([`DEC-29`](../../decisions/DEC-29-views-free-cloud-live.md)).

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Loose items per 100 IDs on the products that run it | Not measured | Under 2, 30 days after `pedd check` fails on them | 2027-03-01 | `pedd check --json`, counted per run |

## Appetite and out of scope

Two weeks of `build` for the ten views and the checks; one more for the five of [the business's views](business.md). Out of scope:

- Editing a view, or saving a layout: the layout is computed on each render ([`MKT-12`](../../foundations/market/view-generation.md)).
- A view written or summarized by a model.
- Views live across repos, with their history and their diff between versions: OpenPEDD Cloud ([`DEC-29`](../../decisions/DEC-29-views-free-cloud-live.md)).

## The views [#the-views]

**Nine views, the ones someone opens before deciding** ([`DEC-47`](../../decisions/DEC-47-lean-views.md)). **One view per kind, each fed by one kind of artifact.** Decisions, the business matrix, use cases, rules, stories and risks are still read for their [loose items](#loose-items), never drawn. A new artifact of that kind is a new node, with
no other edit. What each source table holds is defined where its artifact is.

| `kind` | Shows | Fed by | Its table is defined in |
|---|---|---|---|
| `entities` · [`data-model`](data-model.md) | Each entity, its fields, relations, the modules whose PRDs cite it; its table | Entity files; schema | [Domain](../../foundations/domain/index.md#how-an-entity-is-written) |
| `states` | One state machine per entity | The entity's `States` and `Transitions` | [Domain](../../foundations/domain/index.md#how-an-entity-is-written) |
| `security` | Who does what, what guards each table; on which rows; whose a row is and where a role counts, when written; a short column is its legend's role | `Roles & Permissions`, `Security Policy`, or files `workspace.yaml` names | [`ENT-02`](../../foundations/domain/foundation.md#tables-the-views-read) |
| `context` | The architecture, C4 levels 1 and 2: the system, who uses it, its parts, the services each talks to | `workspace.yaml` components, `.pedd/stack.json`, `Integrations` | [`ENT-02`](../../foundations/domain/foundation.md#tables-the-views-read), [`ENT-16`](../../foundations/domain/workspace.md) |
| `prd` | **Modules and their PRDs**, each PRD with its requirements counted by status. **One PRD opens** to its flows, use cases, transitions, requirements and criteria | The module folders and each PRD | [Modules](../README.md#the-sections-of-a-prd-in-order) |
| `glossary` · `activity` · `sequence` · `stages` | The business: names, processes in swimlanes, each integration's sequence, and where the work stands | The `Glossary`, the `Business Map`, the PRDs' flows and `#### Sequence` blocks, the ADRs | [the business's views](business.md) |

## Loose items [#loose-items]

**Nothing in the spec stands alone** ([`RULE-27`](../../foundations/rules/writing.md#rule-27)). Each loose item is marked in
its view and listed by `pedd check`. **A module listed `unmapped` in the modules index is a module still to define**, not a gap: while a business map waits for its PRDs, one at a time ([`RULE-30`](../../foundations/rules/definition.md#rule-30)), what only those PRDs would cite is not loose:

| Loose item | Found in |
|---|---|
| An ID cited, in the spec, a code anchor, a test name or a delta, that is defined nowhere | Every view |
| A decision that cites no requirement, entity, rule, architecture document or module | `decisions` |
| A `Supersedes` that names no decision, or a loop of them | `decisions` |
| An entity no PRD cites, unless modules are still `unmapped` and another document cites it | `entities` |
| A many-to-many with no associative entity (`RULE-31`) | `entities` |
| A requirement no flow carries, in a PRD with flows | `prd` |
| A `FR` with no criterion | `prd` |
| A transition in a PRD's `States` that its entity does not have | `prd` · `states` |
| An action in a PRD's `Actions`, or a role or action in a `Permissions` matrix written before [`DEC-68`](../../decisions/DEC-68-one-place-per-datum.md), that `Roles & Permissions` does not have | `security` · `prd` |
| A cell of `Permissions` that is none of `yes`, `own unit`, `own` and `no` | `security` · `prd` |
| `own unit` in a role held `everywhere`, or `own` or `own unit` on tables whose `Owner` names no person, or no group | `security` |
| A table nothing protects, when the project lists its tables | `security` |
| When `Owner`, `Roles` or `Acts on` is written: a blank cell (a table with several rows needs its owner in one), two rows of a table with different owners, `shared` beside another, a role of `Permissions` missing from `Roles`, a group no entity defines, or a table `Tables` does not list ([`ENT-02`](../../foundations/domain/foundation.md#owners-and-roles)) | `security` |
| A process that was assessed and has no mark in *Processes*, or one taken by a module that does not exist; a module listed `unmapped` in the index exists | `business` |
| When the as-is lists business use cases: a process no business use case holds, a `core` business use case with no business actor, a business use case naming a process that does not exist | `business` |
| A Glossary name with no label in a declared locale | `glossary` |

## Flows

### F1 · See every view

| Step | Role | Does |
|---|---|---|
| 1 | Team | Runs `pedd view` |
| 2 | — | The reader builds every view from the files at the working tree ([`ARCH-22`](../../foundations/architecture/views.md)) |
| 3 | — | Writes `views.json` and `index.html` to `.pedd/view/`, and opens it on the first view with loose items, or on `context` |

### F2 · One view, scoped

| Step | Role | Does |
|---|---|---|
| 1 | Team | Runs `pedd view <kind> [id]`: `pedd view prd modules/billing/prd.md`, `pedd view trace FR-VEW-01` |
| 2 | — | Opens that view on that ID and what it reaches within the depth asked (`--depth`, 1 by default) |
| 3 | — | `--format mermaid` prints it as Mermaid instead, to paste in a PR or a README |

### F3 · Fail on what is loose

| Step | Role | Does |
|---|---|---|
| 1 | Team | Runs `pedd check`, on the machine, or the CI action runs it on every PR ([`ARCH-13`](../../foundations/architecture/review.md#the-judges-in-ci)) |
| 2 | — | Builds the views and lists every loose item, each as written, with its file and line |
| 3 | — | Fails on each loose item the PR adds or touches; lists the rest as pressure, like a document over budget |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · `--watch` | F1.3 | Rebuilds the views each time a file of the spec is saved; the open page reloads | The views current |
| Alternate · A source missing | F1.2 | A view with no source (no `Business Map`, no code index) shows empty, with what would fill it | Every view listed |
| Alternate · Adopting | F3.3 | While `pedd adopt` runs, the loose items already there are its gaps, one `cover` change per module ([workspace](../workspace/prd.md#adopting-a-running-product)) | The check green on new work |
| Exception · A table it cannot read | F1.2 | The view marks the row and the file, and builds the rest | Every view built but that row |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-VEW-01` | When a person runs `pedd view`, the system shall build every view of [the views](#the-views), write `views.json` and `index.html` to `.pedd/view/`, and open it | One command shows the whole spec | Team | `AC1` · `AC2` | F1 | `draft` |
| `FR-VEW-02` | When a person runs `pedd view <kind> <id>`, the system shall open that view on that ID and what it reaches within `--depth` | A big graph is read by scoping it, not whole ([`MKT-12`](../../foundations/market/view-generation.md)) | Team | `AC1` | F2 | `draft` |
| `FR-VEW-03` | The system shall build every node and edge only from IDs, table rows and links in the spec, the code index and the trace | A drawn or summarized view goes stale and nobody reviews it | Team | `AC1` | F1 | `draft` |
| `FR-VEW-04` | When an artifact of a view's kind is added, the system shall show it in that view with no other file edited | Atomic: nobody keeps a view up to date | Team | `AC1` | F1 | `draft` |
| `FR-VEW-05` | The system shall show each node as its item is written, its ID next to it, and open its source at its anchor on click | [`RULE-20`](../../foundations/rules/cycle.md#rule-20) | Team | `AC1` | F1 · F2 | `draft` |
| `FR-VEW-06` | When a view has no source, the system shall show it empty with the artifact that would fill it | An absent view hides that the spec lacks it | Team | `AC1` | F1 | `draft` |
| `FR-VEW-07` | When `--watch` is on, the system shall rebuild the views on each save of a spec file | The map follows the writing | Team | `AC1` | F1 | `draft` |
| `FR-VEW-08` | When `--format mermaid` is given, the system shall print the view as Mermaid | The one format GitHub renders ([`MKT-12`](../../foundations/market/view-generation.md)) | Team | `AC1` | F2 | `draft` |
| `FR-VEW-09` | When `pedd check` runs, the system shall list every [loose item](#loose-items) and fail on each one the change adds or touches | Loose items are caught where they are made; old ones do not block new work | Team | `AC1` · `AC2` | F3 | `draft` |
| `FR-VEW-10` | When the `prd` view opens, the system shall show the modules and their PRDs only; when a PRD is picked, its flows, use cases, transitions, requirements and criteria | One graph of hundreds of requirements is read by nobody | Team | `AC1` | F1 · F2 | `draft` |
| `FR-VEW-11` | When the spec cites an ID with a reference's prefix (`openpedd:ENT-20`), the system shall take it as that reference's, never as loose, and link it there when `workspace.yaml` names the reference | A spec that builds on another cites it all the time | Team | `AC1` | F1 · F3 | `draft` |
| `FR-VEW-12` | The system shall take as a requirement's criteria the IDs in its `Criteria` column that are rows of the PRD's criteria table, in the form of [`ENT-04`](../../foundations/domain/acceptance-criterion.md) or the earlier `AC-<MOD>-nn` | A spec written before `ENT-04`'s form is not missing its criteria | Team | `AC1` | F1 · F3 | `draft` |
| `FR-VEW-18` | When two `views.json` of one `format` are compared, the system shall give per kind the nodes and edges added, removed or changed, with their counts | `pedd view` and the Cloud mark the same changes | Team | `AC1` | F2 | `draft` |
| `FR-VEW-19` | The system shall offer its renderer as a module an app mounts, taking links per node, live data by ID and a diff to mark | One renderer for every host ([`ARCH-22`](../../foundations/architecture/views.md#rendering)) | Team | `AC1` | F1 | `draft` |
| `FR-VEW-20` | While the modules index lists a module as `unmapped`, the system shall take it as existing, and an entity another document cites as not loose for lack of a PRD | The PRDs come one at a time; the modules waiting are the plan, not a gap | Team | `AC1` | F3 | `draft` |
| `FR-VEW-39` | When `Security Policy` writes an `Owner` column, or `Roles & Permissions` a `Roles` table or an `Acts on` column, the system shall show in `security` whose each table is, where each role is held and what each action acts on, join a table to the group that owns it, a role to the group it is held in and an action to the tables it acts on, and list as loose a blank cell, owners that contradict each other, a role missing from `Roles`, a group no entity defines and a table `Tables` does not list; when none is written, the view shall be as without them | Whose a row is answers whether there are groups, whether one sees another's and what *own* means, in one place; a product with one kind of user writes none of it ([`ENT-02`](../../foundations/domain/foundation.md#owners-and-roles)) | Team | `AC1` · `AC2` · `AC3` · `AC4` · `AC5` | F1 · F3 | `draft` |
| `FR-VEW-40` | The system shall draw `own unit` apart from `own` in `security`, and list as loose a cell of `Permissions`, in `Roles & Permissions` or in a PRD, that is none of `yes`, `own unit`, `own` and `no`, and one that reaches rows nobody is said to own | A value nobody knows was read as a *no*, and a team's rows could not be told from a person's ([`ENT-02`](../../foundations/domain/foundation.md#owners-and-roles)) | Team | `AC1` · `AC2` | F1 · F3 | `draft` |
| `NFR-VEW-01` | The system shall give the same `views.json`, byte for byte, for the same files | The Cloud and a test can compare two builds | — | `AC1` | F1 | `draft` |
| `NFR-VEW-02` | The system shall build every view of a 500-document spec in under 5 seconds on a laptop, and render them offline from one HTML file | It runs on every save and every PR | — | `AC1` | F1 | `draft` |

## Permissions

| Action | Team |
|---|---|
| `pedd view` | yes |
| `pedd check` | yes |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-VEW-01.AC1` | The template's spec with one entity, one PRD and one decision | `pedd view` runs | `views.json` holds the nine kinds, and the page opens on `context` |
| `FR-VEW-01.AC2` | An entity citing an ID defined nowhere | `pedd view` runs | The page opens on `entities`, the entity marked loose |
| `FR-VEW-02.AC1` | A PRD with flows `F1` and `F2` | `pedd view prd <its path>` | Only that PRD's flowcharts and transitions are shown |
| `FR-VEW-03.AC1` | A spec and its `views.json` | Every node and edge is looked up | Each names the file and line it came from |
| `FR-VEW-04.AC1` | The `entities` view built | A new `ENT-nn` file is added and the views rebuilt | The new node is there, and no other file changed |
| `FR-VEW-05.AC1` | The `entities` view | A node is clicked | Its title and description as written, its ID next to them, and its file at its anchor |
| `FR-VEW-06.AC1` | A spec with no `Business Map` | `pedd view activity` | An empty view naming the steps of a business process and `/specify --business` |
| `FR-VEW-07.AC1` | `pedd view --watch` running | An entity file is saved | The page reloads with the change, without a second command |
| `FR-VEW-08.AC1` | An entity with states and transitions | `pedd view states ENT-06 --format mermaid` | A `stateDiagram-v2` that GitHub renders |
| `FR-VEW-09.AC1` | A PR adding an entity no PRD cites | `pedd check` runs in CI | It fails, naming the entity as written and its file |
| `FR-VEW-09.AC2` | A spec with an old loose decision the PR does not touch | `pedd check` runs | It passes, and lists the decision as pressure |
| `FR-VEW-10.AC1` | A product with 13 modules, 15 PRDs and 150 requirements | The `prd` view opens; a PRD is clicked | 13 modules and 15 PRDs, no requirement; then that PRD's flows, use cases, transitions, requirements and criteria |
| `FR-VEW-11.AC1` | An entity citing `openpedd:ENT-20`, and `references` naming `OpenPEDD/openpedd` | `pedd check` runs | Nothing loose for it; its node links to the public spec |
| `FR-VEW-12.AC1` | A requirement whose `Criteria` holds a criterion written `AC-<MOD>-nn`, a row of the criteria table | `pedd check` runs | The requirement is not loose for lacking a criterion |
| `FR-VEW-18.AC1` | Two builds, the second with one entity more and one entity renamed | `diffViews` runs | `entities`: one node added and one changed; `security` changed where a rule cites the renamed entity; every other kind zero |
| `FR-VEW-19.AC1` | An app that mounts the renderer with a link per node, a live state and a diff | A node is clicked | Its detail shows the app's link and the live state; added nodes are marked |
| `FR-VEW-20.AC1` | A to-be process taken by `stock`, listed `unmapped` in the modules index with no folder, and an entity cited only by a decision | `pedd check` runs | Neither is loose; with `stock` gone from the index, both are |
| `FR-VEW-39.AC1` | `job_posts` owned by `Company (company_id)`, `invoices` with a blank `Owner`, and `Roles` holding `company` in `Company` but not `candidate` | `pedd check` runs | `job_posts` joined to the group *Company*, `company` held in it; loose: the blank owner of `invoices` and `candidate` missing from `Roles` |
| `FR-VEW-39.AC2` | The same spec with neither `Owner` nor `Roles` | `pedd check` runs | The `security` view as before, and nothing loose for either |
| `FR-VEW-39.AC3` | `Permissions` with `Acts on`: *Publish a post* on `job_posts`, *Apply* on `applications`, which `Tables` does not list, *Pay* blank and *Sign out* `—` | `pedd check` runs | *Publish a post* joined to `job_posts`, *Sign out* to nothing, the role columns unchanged; loose: *Apply*'s table and *Pay*'s blank cell |
| `FR-VEW-39.AC4` | `job_posts` with two policies, a row each, its owner in only one of them; then with a different owner in each | `pedd check` runs | The first is owned and nothing is loose; the second is loose, naming both owners |
| `FR-VEW-39.AC5` | `job_posts` owned by `Company (company_id) · person (author_id)`; then by `person · shared` | `pedd check` runs | The first is joined to the group *Company* and nothing is loose; the second is loose |
| `FR-VEW-40.AC1` | *Publish a post* with `area` for `company`, *Apply* with a blank cell, and a PRD's matrix with `sometimes` | `pedd check` runs | The three are loose, each naming the value and its role |
| `FR-VEW-40.AC2` | *Publish a post*, on `job_posts`, with `own unit` for `company`, held in `Company`, and `own` for `candidate` | `pedd check` runs | Each edge says its scope. Nothing is loose when the table names the company and the person; with one missing, or `own unit` in a role held `everywhere`, that role's cell is loose |
| `NFR-VEW-01.AC1` | The same commit | The views are built twice | The two `views.json` are identical |
| `NFR-VEW-02.AC1` | A generated spec of 500 documents | `pedd view` runs, network off | Built in under 5 seconds, and the page renders |

## Sources

[`ARCH-22`](../../foundations/architecture/views.md) · [`MKT-12`](../../foundations/market/view-generation.md) · [`DEC-29`](../../decisions/DEC-29-views-free-cloud-live.md) · [`RULE-27`](../../foundations/rules/writing.md#rule-27)
