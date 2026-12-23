---
title: The development cycle
description: ARCH-35 · The kinds of development, how a change propagates through the definition, what is left to review, and where two developments cross
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# ARCH-35 · The development cycle

A **development** goes in, and definition and code come out equal ([`ENT-06`](../domain/change.md)). It changes only the
items it needs. `pedd affected` reads what follows from the branch; nobody writes it by hand
([`DEC-75`](../../decisions/DEC-75-derivations-and-impact.md)).

## The steps

| # | Step | Does |
|---|---|---|
| 1 | **Split** | A request may bring several developments, or join one that exists. Each has its own kind |
| 2 | **Diagnose** | Only when something fails: the service is restored and the cause found. *"I cannot invoice"* may be a bug, a permission or a provider that is down |
| 3 | **Enter** | The **first** item that changes, in the order of the [derivations](derivations.md); between two, the earlier |
| 4 | **Define** | That element is changed |
| 5 | **Propagate** | What uses it is left to review ([below](#propagation)) |
| 6 | **Stop** | What has no impact propagates no further |

## The kinds [#kinds]

The kind is read from the item it enters through. Those marked *said* cannot be read, and whoever defines says them.

| Kind | Group | Is | Enters through | Track |
|---|---|---|---|---|
| Initialization | New | A new project, item by item, in [three deliveries](derivations.md#deliveries) | *Said* | `full` |
| Construction | New | Something planned at the start is built, once the rest is confirmed to hold | *Said* | `full` |
| Business Change | Modification | The scope, a role, a process, a name or a rule changes | Goal, Roles, Processes, Glossary or Rules | `full` |
| Module Change | Modification | An area is created, split or joined | Modules, or Processes when it was not described | `full` |
| Functional Change | Modification | A module that exists does something else, or more | Entities, Use Cases, Screens or PRD | `full` |
| Quality Requirement | Modification | The whole system must meet something new | General Requirements | `full` |
| Design Change | Modification | How something repeated looks or reads | Brand or Design System | `full` |
| Access Change | Modification | What a role may do, or how people get in | Permissions or Authentication | `full` |
| Integration Change | Modification | An outside system is connected, changed or removed, with nothing before it changing | Integrations | `full` |
| Infrastructure Change | Modification | A block, where it runs or how something is stored, with no entity changing | System, Environments or Data | `full` |
| Retirement | Modification | Something stops existing: warned first, then off; its data is kept, moved or deleted, and it says which | *Said*, or read when all it does is remove | `full` |
| Regularization | Modification | Something that already works is written and tested | *Said* | `full` |
| Correction | Correction | The system does not do what the definition says | None: the code changes | `fix` |
| Technical Maintenance | Maintenance | Internal work that changes nothing written | None | `chore` |
| Service Request | Request | Attention, not a change: adding a person, getting a datum. Recorded with no branch; if it repeats, it may start a functional change | None | — |

**Urgent is a separate datum**, and fits any kind. A definition that was wrong and the code follows is a functional change, not a
correction; so is what the definition never covered.

## Propagation [#propagation]

**An element is left to review when it uses one that changed, and its item is derived from the other's.** It is the element, not its
whole item: a new field in *Order* leaves to review the PRDs that use *Order*, not every PRD.

| It uses it when | For |
|---|---|
| It cites its ID, or links its page | Whatever has an ID |
| It says its name | Roles, terms, modules and actions, which have none |

Each one left ends in one of two ways, and either stops it there:

- **It is changed too**, on the same branch; then what uses *it* is looked at.
- **It has no impact**, with its reason, in the development's `definition.md`. The AI proposes the reason; the person reads it at the merge.

```markdown
## No impact

| Changed | In | Why |
|---|---|---|
| `ENT-09` | `PRD` | The wording changed, not what it means |
```

`In` takes an element, a document, an item, or `all`. An item the spec does not hold, such as tables that live only in the code, is
named to be looked at there.

| Moment | What cannot be left |
|---|---|
| A stage closes | One of its own items to review |
| Before `build` | Any: `pedd affected` fails |
| At the merge | Any, nor a difference with the code unsettled |

`pedd check` warns of the same (`coverage`), and fails nothing until this has run on a real project.

## Where it came from [#origin]

Every branch comes from a request or an issue. `definition.md` says it in `origin`: `REC-412`, `client request`, `review`. One with a
`status` is a request's own and needs none. `pedd check` warns of the rest.

## Two developments that cross [#crossing]

Git sees two edits to one line. It does not see one branch removing a field another branch's PRD uses.

| When | How it is seen |
|---|---|
| Both branches are open | `pedd affected --branches`: both change the same element, or one changes what the other uses |
| The base moved | `pedd check` and `pedd affected` say it. The base is merged into the branch **before** `verify`, and both are read again |
| One is chained to the other | Nothing: it is the same work |
