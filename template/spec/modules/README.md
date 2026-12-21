---
title: Modules
description: How a module and its PRDs are written
owner: <owner>
version: "1.10"
updated: "2026-12-21"
source: spec/modules/README.md@2.5
---

Each folder here is a [`Module`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/module.md): a part of the product that
stands on its own. Its PRDs live inside it: `prd.md` first, and more PRDs by topic when it goes over
budget (`modules/<module>/<topic>.md`).

**Empty.** No module is defined yet.

| Module | Code | PRDs |
|---|---|---|

## The sections of a PRD, in order

Six sections, two more only when they apply ([`DEC-46`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-46-lean-definition.md)).

| Section | Holds | Rule |
|---|---|---|
| Frontmatter | `title`, `description`, `owner`, `version`, `updated`, `status` | `status` is moved by a stage ([`RULE-18`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/cycle.md#rule-18)) |
| Frame | Who, what triggers it, in what state it ends, the job the user hires it for; then a `Success metric` row (`baseline` · `target` · `review date` · the event that measures it) and `Out of scope` | One paragraph, one row, one list; `Out of scope` is the only text in the negative |
| Flows | One `### F<n> · <name>` per flow, each [written as a use case](#use-case). A step whose `Does` names another flow (`F2`, or `organizations F1`) **includes** it. Under its heading a flow may name its [piece kind](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/trace-event.md#pieces), `Piece: form.compound`, and hold a `#### Sequence` in Mermaid when [the map of a definition](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/definition-map.md#when-a-diagram-is-drawn) says | Each path ends in a known state |
| Functional requirements | A table `ID` · `Requirement` · `Flows` · `Criteria` · `Status` | [`ENT-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/requirement.md); a requirement no flow carries is loose ([`RULE-27`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-27)) |
| Non-functional requirements | A table `ID` · `Quality` · `Requirement` · `Verified by` · `Status`. `Quality`: performance, availability, security, privacy, audit, accessibility or compatibility; `Requirement` with its number (*p95 under 800 ms with 50 users at once*); `Verified by`: a test, a load test, a monitor or a fitness function | Only what is this module's, or tighter than `Quality Standards`; a system-wide quality is cited there (`NFR-SYS-nn`), never copied |
| Acceptance criteria | `Given / When / Then`, at least one per `FR`, and one per `NFR` verified by a test | [`ENT-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/acceptance-criterion.md); each one names a test ([`DEC-48`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-48-lean-cycle.md)) |
| Actions | A table: `Action`, one row per action its flows take, named as the matrix of `Roles & Permissions` names it. No roles: who may do each is drawn from that matrix by the `prd` view | [`DEC-68`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-68-one-place-per-datum.md); a PRD written before with a `Permissions` matrix still reads, and `pedd check` warns |
| Contracts | Input, output, errors of each action. **Only when** the module has an API or an integration | [`ENT-05`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/contract.md) |
| Variations | Flags, plans, A/B tests where it behaves differently. **Only when** one exists | — |

The transitions a flow touches are drawn by the `prd` view from the entity's `Transitions`; screens,
their copy and the test data live in the mockup and the seed, in code.

## How a use case is written [#use-case]

As in appendix A of [Anda](https://www.inf.ufpr.br/andrey/ci162/docs/Anda-Comparing_Effort_Estimates_Based_on_UCP.pdf), after Cockburn ([`DEC-59`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-59-use-cases.md)). An example:

```markdown
### F1 · Sell on credit

| Field | Says |
|---|---|
| Scope and level | The shop · user goal |
| Goal | The client takes the goods today and pays later |
| Preconditions | The day is open |
| Primary actor | Seller |
| Secondary actors | None |

| Step | Role | Does |
|---|---|---|
| 1 | Seller | Picks the client and the products |
| 2 | System | Shows the total and what the client already owes |
| 3 | Seller | Confirms |
| 4 | System | Stores the sale and adds it to the client's account |

Ends in success: the sale is stored, and the debt is the client's.

#### Alternative 1a · The client is new

| Step | Role | Does |
|---|---|---|
| 1a1 | Seller | Writes the name and the phone |
| 1a2 | System | Stores the client |

Returns to step 2.

#### Exception 3a · The sale goes over the client's limit

| Step | Role | Does |
|---|---|---|
| 3a1 | System | Says by how much, and offers to charge now |
| 3a2 | Seller | Leaves the sale |

Ends in failure: nothing is stored.

#### Variations

- With no phone, the client is stored and marked to complete.
```

| Part | Rule |
|---|---|
| Scope and level | Of which system; then `user goal`, what a person comes to do, or `part`, a piece other flows include |
| Goal · Preconditions | What the person gets · what is already true. *None* is said, never left blank |
| Primary · secondary actors | Who starts it, a role or the system · who or what else takes part, such as a bank; *none* is said |
| The steps | The main scenario: one action of one side each, the person or the system, to the goal |
| **Alternative** | Another way to the same goal. It ends in success, or returns to a step |
| **Exception** | Something fails or is not allowed. It ends in failure, or returns to a step once solved |
| Each of the two | Named by the step it leaves and a letter, `3a`, then its condition; the letters run on across both. Its own steps, `3a1`, `3a2`, and where it ends |
| How it ends | One line under the steps: `Ends in success: …` · `Ends in failure: …` · `Returns to step 2`. It is not a step |
| Variations | A detail that changes, with no path of its own. Left out when there is none |

A flow written before, with its other paths in one table `Flow` · `From` · `If` · `What changes` · `Ends in`, still reads and is
asked for nothing new; it takes this form the next time a change touches it.

## Rules for a PRD

| Rule | Why |
|---|---|
| An entity or a cross-module rule found while writing goes to the foundations | [`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01) |
| Every `FR` has at least one criterion | A requirement without a case is not testable |
| A number that governs is written once: here, or in Business if the whole product uses it | One thing, one place |
| Budget 4,000 tokens; split by topic beyond it | [`RULE-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-04) |
