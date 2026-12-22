---
title: Project views
description: ARCH-22 · How the reader turns a project's spec into the data of every view, and how pedd view and the Cloud render it
owner: Kevin
version: "1.16"
updated: "2026-12-22"
---

# ARCH-22 · Project views

**One model, many views** ([`MKT-12`](../market/view-generation.md)): the reader reads the spec once and
each view is a function over that model. What each view shows is in [views](../../modules/views/prd.md#the-views);
here, how its data is made. Answers [`NFR-VEW-01`](../../modules/views/prd.md#requirements) and `NFR-VEW-02`.

```
 spec files ─┐
 workspace ──┼─▶ @openpedd/reader ─▶ viewData ─▶ views.json ──┬──▶ pedd view → .pedd/view/index.html
 stack ──────┤      (readSpec)        one function             ├──▶ pedd view --format mermaid
 schema ─────┘                        per kind                 └──▶ OpenPEDD Cloud (pinned reader)
```

## What the reader adds

| Function | Takes | Gives |
|---|---|---|
| `viewData` | The model, plus `workspace.yaml`, the detected stack and the schema when the caller has them | `views.json`: every view and every loose item |
| `renderViews` | `views.json` | One HTML file, no network, with the renderer and its layout inlined |
| `toMermaid` | One view | Its Mermaid text: `flowchart`, `stateDiagram-v2`, `erDiagram`, or a table for a matrix |
| `diffViews` | Two `views.json` of one `format` | Per kind, the nodes added, removed or changed (label, status, group) and the edges added or removed, with their counts |
| `mountViews` | An element, `views.json`, and `links`, `overlay`, `diff`, `labels` | The page's renderer as an ES module, for an app to mount; ELK passed in |

**Each kind is one module of the reader** (`views/<kind>.ts`) that exports `build(model, sources)`. It
reads one kind of artifact and nothing is listed by hand, so a new file of that kind is a new node. A
new kind is one new module and one row in the views table.

## `views.json`

```json
{
  "format": 1, "product": "reclee", "commit": "3fa9c1e",
  "views": {
    "decisions": {
      "sources": ["spec/decisions/"],
      "nodes": [{ "id": "ADR-07", "type": "adr", "label": "Store the workflow as a JSON graph",
                  "status": "superseded", "group": "automations",
                  "at": "spec/decisions/ADR-07-workflow-graph.md#adr-07", "line": 9 }],
      "edges": [{ "from": "ADR-09", "to": "ADR-07", "type": "supersedes" },
                { "from": "ADR-07", "to": "FR-AUT-04", "type": "cites" }],
      "matrix": null,
      "empty": null
    }
  },
  "loose": [{ "view": "decisions", "id": "DEC-12", "says": "…", "at": "spec/decisions/DEC-12-stack.md", "line": 3,
              "kind": "cites-nothing" }]
}
```

| Field | Holds | Rule |
|---|---|---|
| `nodes` | One per item: its ID, its type, its title or governing sentence as written, its status, its group (module, package or layer), its source and line | The label is copied, never shortened by a model ([`RULE-20`](../rules/cycle.md#rule-20)) |
| `edges` | `from`, `to`, `type`; a `label` when the source table gives one (a field name, a transition's trigger) | Only edges whose two ends are nodes; an end that is missing is a loose item, unless it carries a reference's prefix (`openpedd:ENT-20`): that end is the reference's |
| `matrix` | For `security`, `business` and a PRD's use cases: `rows`, `cols`, and the cell text | A matrix is not drawn as a graph |
| `empty` | When the view has no source: the artifact that would fill it | [`FR-VEW-06`](../../modules/views/prd.md#requirements) |
| `loose` | Every loose item, with its kind and where it is | One list for `pedd check` and the page |

**Deterministic**: nodes and edges sorted by ID, no time in the file, only the commit. **No layout in the
data**: a saved layout drifts and conflicts in git, so positions are computed on each render. The
format has its own `format` number; a change to its shape is a major of the reader ([`ARCH-20`](reader.md#versions)).

## How each kind reads its source

| Kind | Reads | Edges from |
|---|---|---|
| `decisions` (check only) | The header of each file in `decisions/`: `Status`, `Supersedes` | `Supersedes` → `supersedes`; every other ID the body cites → `cites`, grouped by the module that owns it |
| `entities` · `states` | Each entity's `Fields`, `States`, `Transitions` | A field that names an entity → relation; a PRD that cites the entity → `used by` |
| `data-model` | What the ORM keeps, named by `views.data-model`; Drizzle's state beside each migration ([`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md)), Prisma's contract or schema ([`DEC-72`](../../decisions/DEC-72-prisma-read-from-contract-or-schema.md)) | Foreign key → `references`; table → `is` → [its entity](../../modules/views/data-model.md#how-a-table-meets-its-entity) |
| `security` | The matrix and tables of `Roles & Permissions` and `Security Policy`, their `Roles`, `Owner` and `Acts on` when written ([`ENT-02`](../domain/foundation.md#owners-and-roles)), or the files `workspace.yaml` names under `views.security` | Role → action, with its scope; policy → table; `SEC-nn` → what it cites; action → the table it acts on; table → the group that owns it; role → the group it is held in |
| `context` | `workspace.yaml` components, `.pedd/stack.json`, `Integrations` | Component → component from the workspace graph; component → provider from `Used by` |
| `business` (check only) | `initial-assessment.md` and `processes.md` of the `Business Map` | Role → process; process → module |
| `prd` | The module folders; then one PRD's `Actions`, with who may do each from `Roles & Permissions`, flows, `States`, requirements and criteria | Module → PRD; inside a PRD: step → next step; alternative or exception → the step it leaves from, its own steps, and the step it returns to; requirement → its flows and criteria |
| `glossary` | The `Glossary`'s tables | Name → where it is defined; old name → new name |
| `activity` | Each `### PRC-nn` steps table and its alternates (`If`, `Ends in`) | Step → next step in its role's lane; decision → alternate with its guard, `[else]` on the main path; alternate → the step it returns to; `3a` · `3b` between a fork and a join |
| `sequence` | Each `#### Sequence` block of a PRD's flow or an ADR, in Mermaid | Participant → participant per message, in order, with its kind and fragment |
| `use-cases` (check only) | Every PRD's `### F<n>` steps | Role → flow, inside its module |
| `stages` | The `Glossary`, the `Business Map`, the entities, `foundations/business/` with `stages.md`, `Roles & Permissions`, the modules index and statuses, the roadmap | Stage → next stage; stage → each piece it needs; a piece not written names where it goes ([`DEC-31`](../../decisions/DEC-31-client-stages.md)) |

A file a view needs that is not given leaves that view `empty`; the rest are built. **A kind marked
_check only_ is built for its loose items, never shown** ([`DEC-47`](../../decisions/DEC-47-lean-views.md)); `rules`,
`stories` and `risks` are too.

## Rendering

The page is the same for `pedd view` and the Cloud: a sidebar of the ten kinds with their loose count,
the view in the middle, and the item as written on the right. **Layout is ELK** (layered for graphs), bundled into the page; **`activity` and `sequence` are
drawn as UML draws them**: swimlanes with UML nodes, lifelines with messages in order; a graph over 150 nodes opens grouped by module, a group expanding on
click. `renderViews` inlines `mountViews` into one file; the Cloud mounts it with its own links, live
data by ID and a diff, and specifies its own screen ([`DEC-29`](../../decisions/DEC-29-views-free-cloud-live.md)).

## Decisions

| # | Decision | Discarded, and why | Status | Date |
|---|---|---|---|---|
| 1 | A JSON per build, then a renderer | Rendering straight from the model: the Cloud would need its own reading | accepted | 2026-11-22 |
| 2 | Layout computed on each render, with ELK | A saved layout: drifts, conflicts in git. dagre and Graphviz: ELK lays out big layered graphs better, and Mermaid moved to it | accepted | 2026-11-22 |
| 3 | A decision's edges are the IDs it cites | A new `Affects` field: a second list of what the body already cites | accepted | 2026-11-22 |
| 4 | Mermaid as an export, not the renderer | Mermaid's C4 is experimental, and it cannot expand groups | accepted | 2026-11-22 |
| 5 | Activity and sequence laid out by their own UML layout, not ELK's layered graph | A layered graph: no lanes, every node a box, a loop indistinguishable from a step | accepted | 2026-12-03 |
