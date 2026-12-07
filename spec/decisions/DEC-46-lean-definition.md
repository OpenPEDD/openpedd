---
title: "DEC-46 · A definition keeps what someone reads to decide or a check uses to verify"
description: The map of a definition drops organization and business use cases; a PRD keeps six sections, its NFRs measurable and checked; activity and sequence diagrams only where a test says so
owner: Kevin
version: "1.0"
updated: "2026-12-03"
---

# DEC-46 · A definition keeps what someone reads to decide or a check uses to verify

**Date:** 2026-12-03

**An artifact stays when a person reads it to decide or a check uses it to verify; written by hand and
saying what another already says, it goes** ([`ARCH-24`](../foundations/architecture/definition-map.md)).

| Item | Now | Why |
|---|---|---|
| Organization (level 2) | Gone; roles live in `Roles & Permissions` | A chart of who reports to whom changes no screen; the system needs the roles and what each may do |
| Business use cases (level 3) | Gone; processes start the map | Each one is a name over a list of processes, and nobody decided anything from it the processes did not show |
| Use case diagram (level 10) | Gone; a PRD's flows are its system use cases, as tables | Actors joined to ovals repeat the `Role` column of the steps |
| Entities and states | Kept, at the center | The data model comes from them, and most business rules are a transition |
| Activity diagram | Only for a process with two roles or more handing work over, a decision, a loop or a parallel path, two entities or more changing state, or money and regulated work; otherwise the steps table alone | The diagram earns its place where work changes hands or branches |
| Sequence diagram | New: in a flow with three technical parties or more, anything asynchronous, a failure halfway, or auth between systems; Mermaid by hand in the PRD or the integration's ADR | The order of calls and what happens when one fails is what breaks; it cannot be read from a steps table |
| PRD frame, metric, appetite | One section, `Frame`: who, trigger, end state, metric, out of scope | Three sections said one paragraph |
| PRD `FR` | `ID` · `Requirement` · `Flows` · `Criteria` · `Status`; `reason` and `roles` gone | The frame says why; `Permissions` says who |
| PRD `NFR` | Own table: `ID` · `Quality` · `Requirement` (with its number) · `Verified by` · `Status`; only what is this module's or tighter than `Quality Standards` (`NFR-SYS-nn`) | A quality with no number and no check is a wish; a system-wide one is written once |
| PRD `States` | Gone | It copied the entity's transitions; the `prd` view draws them from the flows |
| PRD `Screens and copy`, `Test data` | Gone; they live in the mockup and the seed, in code | They were written twice, and the code copy is the one that runs |
| PRD `Contracts`, `Variations` | Only when there is an API or an integration; only when a flag or plan exists | An empty section is noise |
| `Market`, `Marketing` | Optional, out of a new project's template | They are about the business, not the application |

**Why:** a small team builds and keeps an application with agents. What it reads is what it keeps up to
date; everything else goes stale and misleads.
