---
title: "CHG-049 · Deciding what to build, from evidence: definition"
description: The request, item by item — a `discover` step that turns what customers say and do into ranked opportunities, each one a change ready for `specify`
owner: Kevin
version: "0.3"
updated: "2026-12-01"
status: draft
prds: []
---

# CHG-049 · Deciding what to build, from evidence

**Scope:** a request on the framework; it touches the cycle, `map`, `measure`, traceability and the
MCP. **Track:** `full` (a new step, new entities). **Status:** `draft`, nothing written in the spec yet.

## What was asked

Kevin, 2026-11-30, after reading Y Combinator's *Cursor for Product Managers* request (Spring 2026):
coding agents made *how* to build cheap, so the cost moved to *what* to build. A tool for that step
reads interviews, tickets and usage, answers "what should we build next?" with cited reasons, proposes
the change to screens, data and flows, hands it to agents, and learns from what happened after launch.

OpenPEDD already covers from the change onward (`specify` to `measure`, freshness, traceability).
**What is missing is the step before the change**: evidence arrives scattered (`/idea` into
`open/ideas.md`, the `Pains` of the `Business Map` drawn once in discovery, the candidate stories
`measure` leaves), and nothing gathers it, cites it or ranks it.

**The bet, in one line:** *a "Cursor for PMs" proposes what to build; OpenPEDD keeps it true while it
is built.* Whatever proposes, the proposal lands here as a change with its evidence attached.

## The five parts, and the scope

Kevin, 2026-11-30: **OpenPEDD covers all five parts of the loop.** The scope narrows in one place
only: **it connects to the tools a team already uses to capture data; it does not build its own.**

| # | Part | Answers | Today | What this adds |
|---|---|---|---|---|
| 1 | **Discover** | What hurts the customer | `map --business` once, at the start | Continuous evidence from: feature-request boards and public roadmaps, call recordings, support tools |
| 2 | **Decide** | Which one now, and why | Nothing: decided by word of mouth | The ranking, over **metrics tracked all the time**, not only on a review date |
| 3 | **Define** | What exactly, how it looks, how it is built | `specify` → `architect` → `design` → `plan` | The change prefilled from the opportunity |
| 4 | **Build** (and validate) | Is it built as defined | `build` → `verify` → `accept` | Nothing |
| 5 | **Maintain** (launch and measure) | Did the bet pay off | `publish` → `measure`, once per PRD | **Recurring measurement with charts** of how each metric is trending |

Part 5 feeds part 1: a metric that did not move is evidence. The client's stages
([`DEC-31`](../../decisions/DEC-31-client-stages.md)) are a client's first pass, done once; these five
are the loop every improvement goes through.

### The loop, simply

![The OpenPEDD loop: Discover, Decide, Define, Build, Maintain](loop.png)

Its source is [`loop.html`](loop.html).

| Part | Starts | Ends | What stands out |
|---|---|---|---|
| **Discover** | Evidence arrives | Opportunities, each citing its evidence | **Integrations**: feedback boards, call recordings, support, analytics, surveys |
| **Decide** | Ranked opportunities | A person picks one; a change opens | **A person decides**: the tool ranks, with visible factors |
| **Define** | A requested change | Spec approved, plan ready | **Framework and skills**: the spec, the skills, the merge gates |
| **Build** | The plan's tasks | A person accepts | **The AI builds**: agents, judges, sandboxes, tests |
| **Maintain** | It is published | The metric answers | **Launch and measure**: deploy, flags, analytics; spec and code kept in step |

Discover and Decide are what this change adds; Define and Build exist today; Maintain exists, once
per PRD, and becomes recurring here.

## The items

| # | Item | State | Notes |
|---|---|---|---|
| 1 | **Frame**: who, what starts it, how it ends | answered | A product engineer or PM, or the scheduler. Starts when evidence arrives or when someone asks "what next?". Ends with a ranked list, and one opportunity turned into a `requested` change |
| 2 | **Where it sits** | assumed | A step `discover` before `specify`, running continuously, not a numbered stage of one change: it feeds changes, it is not one. Alternative: a continuous mode of `map`. Decided in a `DEC` |
| 3 | **Evidence** (`EVD-nnn`), a new entity | assumed | One piece of what a customer said or did: an interview excerpt, a ticket, a feedback post, a metric reading, an NPS answer. Holds its source, date, segment, the customer's own words, and a link to the original. Lives in `open/evidence/`. Personal data stripped or pseudonymized on the way in |
| 4 | **Opportunity** (`OPP-nnn`), a new entity | assumed | A recurring pain or unmet need, clustering several `EVD`. Holds frequency, severity, segments, the strongest quotes, the contradicting evidence, and the IDs it would touch (`PRD`, `ENT`, flows). States: `open` → `proposed` (a change exists) → `shipped` → `confirmed` or `refuted` by `measure`; or `dropped`, with why. Lives in `open/opportunities.md` |
| 5 | **Where evidence comes from** | answered | **Connected, never built**: the tools the team already uses. Capabilities, never brands: *feature-request board or public roadmap*, *call recordings and their transcripts*, *support* (tickets, chat), *product analytics*, *surveys*. Each an adapter in `workspace.yaml` `tools.discover`. In the framework, files dropped into `open/evidence/inbox/` and a `/discover` run; continuous ingestion is Cloud |
| 6 | **What exists already and is reused** | answered | `/idea` writes an `EVD` instead of a loose line. `measure` writes an `EVD` (the metric reading) and moves its `OPP` to `confirmed` or `refuted`. `map --business` seeds `OPP` from the `Pains` |
| 7 | **Main flow** | assumed | 1. Evidence comes in and is normalized into `EVD`. 2. `discover` clusters it into new or existing `OPP`, citing each `EVD`. 3. `pedd next` ranks the open `OPP`. 4. A person picks one. 5. A change is cut, `requested`, with `definition.md` prefilled from the `OPP`: the story, the quotes, the IDs it touches, the proposed delta to screens, entities and flows. 6. `/specify-interview` asks only what is still missing. From there, the cycle as today |
| 8 | **The ranking** | assumed | Frequency, severity, segment weight, the metric it would move (from the `Business Context` north-star), effort as `plan` would size it, confidence. The weights live in `workspace.yaml`; the score shows its factors, as `pedd weigh` does. **The tool computes the score; a model only clusters and cites** |
| 9 | **Traceability** | assumed | The chain gains a first link: `EVD` → `OPP` → `CHG` → `FR` → test → release → metric. `pedd trace FR-xxx` reaches the customer's words. A requirement with no `OPP` is allowed (not everything starts from a customer) but shown |
| 10a | **Metrics tracked all the time** | answered | Deciding (part 2) reads each product metric continuously from the analytics tool, not only on a PRD's review date. Measuring (part 5) runs on a schedule and draws each metric over time against its baseline and target. Which changes the `measure` stage, today one check per PRD |
| 10 | **The loop back** | assumed | `measure` compares the prediction kept on the `OPP` against the result. Over time, `pedd next --calibration` shows how well the ranking predicted, as `judges bench` does for judges |
| 11 | **Who can do each action** | assumed | Anyone on the team adds evidence. Picking an `OPP` to become a change is a person, never the agent ([`DEC-27`](../../decisions/DEC-27-request-agreed.md) still applies). The agent never writes the spec from evidence: it proposes, `specify` writes |
| 12 | **What it shows** | assumed | `pedd next`: the ranked table, each row with its score's factors, how many `EVD`, the best quote, the IDs it touches. A new view, `opportunities`, beside the others in `pedd view` |
| 13 | **Proposed change to screens, data and flows** | assumed | The `OPP` names the flows, `ENT` and screens it would touch, read from the spec through the MCP; the prefilled definition proposes the delta. `design` still draws it and `specify` still writes it |
| 14 | **Interop** | assumed | An `OPP` or a whole change can be pushed in from any outside product tool through the MCP (`propose_opportunity`, beside `propose_delta`) or a file. OpenPEDD is where those tools' output lands |
| 15 | **Free and Cloud** | assumed | Framework: the format, `/discover` on files, `pedd next`, the view, the trace. Cloud: adapters that read support, analytics and recordings all the time, clustering as it arrives, the live ranking |
| 16 | **Metric** | missing | Proposed: share of accepted changes that carry an `OPP`; share of shipped `OPP` that `measure` confirms. Target and review date to set |
| 17 | **Appetite** | missing | Proposed: the format and `pedd next` first (entities, view, trace); clustering with a model second; Cloud adapters last |
| 18 | **Out of scope** | answered | Building a capture tool of our own: no call bot, no feedback board, no support desk, no analytics. OpenPEDD connects to the ones the team uses. Writing the PRD from evidence without a person |
| 19 | **Acceptance examples** | assumed | *Given three tickets and one interview about exporting the cartera to Excel, `discover` leaves one `OPP` citing the four `EVD`.* *Given that `OPP` picked, a change is cut whose `definition.md` holds the quotes and names the `ENT` it touches.* *Given an `FR` from that change, `pedd trace` shows the four `EVD`.* *Given a metric that did not move on the review date, the `OPP` is `refuted` and its prediction recorded* |
| 20 | **Test data** | missing | Proposed: InsuNova's SUNI feedback once it is in use; until then, Reclee's support tickets |
| 21 | **What has to exist first** | answered | The reader's index of IDs and the trace (roadmap steps 6 and 9); the MCP (step 8). `pedd next` can come before ingestion |

**Count:** 22 items · 7 answered · 12 assumed · 3 missing (metric, appetite, test data).

## Decisions this needs

| Decision | Options |
|---|---|
| A step of its own, or a mode of `map` | `discover` step (proposed) · `map --continuous` · inside `specify` |
| Where evidence lives | `open/evidence/` in the spec (proposed: it is not spec, it never governs, like every `open/` item) · outside the repo, linked |
| Personal data in evidence | Pseudonymized on the way in (proposed) · kept, under `Privacy` |
| The name of the ranking command | `pedd next` (proposed) · `pedd discover` · `pedd rank` |

## Summary to confirm

A `discover` step before `specify`: customer evidence (`EVD`) is clustered into opportunities
(`OPP`), ranked by a score the tool computes with visible factors, and one picked by a person becomes
a `requested` change prefilled with its evidence. The trace starts at the customer's words and ends at
the metric, and `measure` closes the loop by confirming or refuting the opportunity. Framework: the
format, `/discover` on files, `pedd next`. Cloud: continuous ingestion and the live ranking.

**Before `specify`:** survey who already does this (Productboard, Dovetail, Enterpret, Cycle, Stride,
Mimir, the YC request itself) into `foundations/market/`, dated, and take the best of each.

**To confirm:** the summary, items 2 to 15, and the three missing ones. Once `confirmed`, `specify`
writes the `DEC`, the module, the two entities, and the rows in `capabilities.md`.
