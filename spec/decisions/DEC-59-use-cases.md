---
title: "DEC-59 · Use cases are an item, and the size of the work is counted from them"
description: The list of what each person can do with the system exists before the PRDs; each use case weighs 1 to 3 points by its steps and paths, one more with a sequence
owner: Kevin
version: "1.0"
updated: "2026-12-19"
---

# DEC-59 · Use cases are an item, and the size of the work is counted from them

**Date:** 2026-12-19 · Closes whether use cases are an item of a definition · Amends [`DEC-57`](DEC-57-items-and-records.md): 19 items

| Decided | Why |
|---|---|
| **[Use Cases](../foundations/architecture/items/use-cases.md) is an item of Product**, before *Modules* | A PRD's flows are its use cases, so the whole list existed only once every PRD was written: too late to size a project, to cut its modules or its screens |
| **It comes from the processes, the entities, the rules, the objectives and the roles**, and says which one it serves | About a third of the use cases of two real products were in modules whose definition names no process |
| **Before its PRD, a use case has the size expected; after, the one counted from its flow** | An estimate until the client confirms the definition, and then a fact |
| **The size is in use case points**: up to 3 steps and paths, 1; 4 to 7, 2; 8 or more, 3 | A client recognizes what they can do with the system and can check it. Published comparisons put it closer than experts' guesses ([Anda](https://www.inf.ufpr.br/andrey/ci162/docs/Anda-Comparing_Effort_Estimates_Based_on_UCP.pdf), [`MKT-29`](../foundations/market/effort-measurement.md#use-case-points)) |
| **One point more when it needs a sequence** ([`ARCH-24`](../foundations/architecture/definition-map.md#when-a-diagram-is-drawn)) | An outside service, a queue or a failure halfway is work its steps do not show, and that test already existed |
| **A change counts only what it adds, changes or removes**, one point at least for each use case touched | Most work after the first version is on what exists |
| **Each is [written](../modules/README.md#use-case) as in appendix A of that study**, after Cockburn's template; alternatives and exceptions apart, each with steps of its own | It is the form its count was made on, and it asks what a flow left out: the goal, the preconditions, the other actors, what is done when it goes wrong |
| **A flow written before still reads**, and keeps its size | No project rewrites its PRDs to update |
| **`pedd size` counts**, for the product or with `--against` for a change; `pedd check` compares the list with the roles, the processes, the modules and the flows | A person counting would argue the number |
| **A project with no list is asked for nothing** | Its flows are read as they are |

The weights of `pieces` in `workspace.yaml` ([`DEC-43`](DEC-43-human-time.md)) stay until hours are read per point.
