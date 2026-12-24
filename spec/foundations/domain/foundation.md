---
title: Foundation
description: ENT-02 · A document every stage reads before working
owner: Kevin
version: "1.22"
updated: "2026-12-22"
---

# ENT-02 · Foundation

A foundation is a document that **constrains** what the stages produce. It is read before working,
not produced by the work. Each stage's [`Context Pack`](context-pack.md) names the foundations it
includes.

| Foundation | What it defines | Read by |
|---|---|---|
| `Business Context` | Product goal, audience, pricing, north-star metric, positioning: what we decided | `specify` |
| `Business Map` | How the client's organization works today (the **Initial Assessment**: people and roles, processes, tools and spreadsheets, pains) and how it will work with the system (**Processes**: what changes, which processes the system takes, the modules and their order). Required when the product changes how an organization works; optional otherwise ([`DEC-24`](../../decisions/DEC-24-business-map.md), [map](../../modules/map/prd.md#business-mode)) | `specify` · `map` |
| `Market` | Competitors, tools, market size, studies: what we measured outside, each with its survey date | `specify` |
| `Domain Model` | Each entity (`ENT`), once: fields, states, transitions | All |
| `Glossary` | What each thing is called in code (`Name`) and on screen, one column per locale headed by its code (`en`, `es`); names no longer used ([`DEC-33`](../../decisions/DEC-33-names-per-locale.md)) | All |
| `Roles & Permissions` | Which role performs which action | `specify` · `design` · `verify` |
| `Brand Guidelines` | What the brand is and how it is used anywhere: the promise and traits drawn from the `Business`, the name, the logo and how it is used, the brand palette and type with their licenses, imagery, the digital identity (icons, the share image), applications, partners; the values in `packages/brand` ([how they are written](../brand/guidelines.md), [`DEC-45`](../../decisions/DEC-45-brand-identity.md)) | `specify` · `design` · `build` · `publish` |
| `Brand System` | Required when the product has screens, answered before any PRD, or `pending` on purpose ([`DEC-52`](../../decisions/DEC-52-brand-before-prds.md)). The direction picked (its identity is the `Brand Guidelines`), its palette (a ramp per hue and theme, each step with its role; status and data-visualization palettes), type, the space scale named by use, the heights of its controls, radii, focus, widths, tokens in three tiers (primitive, semantic, component) with a mode per theme, in the W3C DTCG format unless the code keeps them another way ([`MKT-21`](../market/interface-design.md)), components, UI libraries and preferences; the pattern each recurring piece follows (filters, badges, toasts, settings, paywalls); the widths a screen is checked at; and its **component catalog**: every reusable piece with a story per state, when to use it and its status (`experimental`, `stable`, `deprecated` with its replacement), versioned with a changelog, served to agents through an MCP ([`MKT-06`](../market/component-catalogs.md), [`DEC-38`](../../decisions/DEC-38-design-foundations.md)) | `design` · `build` |
| `Voice & Tone` | How the product speaks to its users, inside the product: neutral and professional unless it says otherwise ([`DEC-80`](../../decisions/DEC-80-design-changes-written.md)) | `design` · `publish` |
| `Marketing` (optional) | How the product speaks to people who do not know it yet: messages, channels and the rules of each format | `specify` · `publish` |
| `Architecture Rules` | Layers, conventions and patterns, why each exists, why the stack was chosen, and what must not be touched | `architect` · `plan` · `build` · `verify` |
| `Security Policy` | Security rules that always hold | `architect` · `verify` |
| `Privacy` | Which data is personal, why it is held, how long it is kept, who processes it and how it is deleted, research recordings included ([`ARCH-26`](../architecture/research.md)) | `specify` · `architect` · `verify` |
| `Quality Standards` | The system's qualities, a table `NFR` (`NFR-SYS-nn`) · `Quality` (one of ISO/IEC 25010's, [`MKT-18`](../market/quality-and-risk.md)) · `The system shall` · `Measured by`; performance, accessibility and i18n budgets; eval thresholds; the contract every write follows | `architect` · `design` · `verify` |
| `Integrations` | Each external provider: what is used, its sandbox, its limits | `architect` · `build` |
| `Delivery Pipeline` | CI/CD: checks (among them the one that rejects a change to `plan`'s tests), the mutation tool, what runs at each moment, environments, feature flags, the watch window, rollout | `plan` · `build` · `verify` · `publish` |
| `Tracking Plan` | The analytics events each metric is measured with | `specify` · `build` · `measure` |
| `Test Data` | Sample data shared by mockups, tests and the final check; the golden sets of evals | `design` · `plan` · `verify` |

A foundation that does not exist yet is marked empty, not invented. `map` fills what it can infer
from existing code ([`modules/map`](../../modules/map/prd.md)).

## Tables the views read [#tables-the-views-read]

Three foundations hold a table the `security` and `context` views are drawn from
([views](../../modules/views/prd.md#the-views)). When the code already holds it, `workspace.yaml` names
the file under `views` ([`ENT-16`](workspace.md)) and the spec keeps only the why: **the code wins over a
copy** ([`RULE-01`](../rules/writing.md#rule-01)).

| Foundation | Table | Columns | Or, from the code |
|---|---|---|---|
| `Roles & Permissions` | Permissions | `Action`, then one column per role; each cell a [scope](#owners-and-roles), `yes`, `own unit`, `own` or `no`; `Acts on` (optional): the tables of `Tables` the action reads or changes, or `—` ([owners and roles](#owners-and-roles)) | `security.permissions`: a TOML, YAML or JSON file of role → action → scope, or a script that prints it as JSON; `Acts on` is still written in the spec |
| `Roles & Permissions` | Roles (optional) | `Role` · `Answers for` · `Held in`: `everywhere`, a [group](#owners-and-roles) by its entity, or `outside` | — |
| `Security Policy` | Tables | `Table` · `Protected by` · `Roles` · `Rule` · `Owner` (optional): `person`, a [group](#owners-and-roles) by its entity, both, or `shared`, each with the field that holds it in brackets: `Company (company_id) · person (author_id)` | `security.policies`: the migrations, where each `CREATE POLICY … ON <table>` is a row; without it, `data-model`, each table with its policies ([`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md)). The `Owner` column is still written in the spec |
| `Security Policy` | Rules | One `SEC-nn` heading per rule, the rule as its title | — |
| `Integrations` | Providers | `INT-nn` · `Provider` · `Used for` · `Used by` (the components) | — |

A project that lists its tables lists all of them: one with no row in `Tables` is loose
([`RULE-27`](../rules/writing.md#rule-27)).

## Owners and roles [#owners-and-roles]

Who may do what says nothing of whose a row is, nor of what it is done to. Three optional details say it,
with one concept each; the framework names no organization, team or workspace:

| Term | Means | Written |
|---|---|---|
| **Group** | An entity people belong to, whatever the product calls it: an organization, a team, a workspace, a clinic | Nowhere new: an entity of the `Domain Model`, named where it is used |
| **Owner** | Whose the rows of a table are: `person` (who made it, whom it is assigned to or about), a group by its entity, or both, when a row is of a person inside a group; or `shared`, alone (nobody's: every row is for whoever may reach the table) | The `Owner` column of `Tables` in `Security Policy` |
| **Held in** | Where a role counts: `everywhere`, or in a group, which makes the role given per group: a person may hold it in one and not in another. `outside`: who takes part in a process and is not of the business, such as a supplier; it holds no access | The `Roles` table of `Roles & Permissions` |
| **Acts on** | The tables an action reads or changes: what joins a role, through its actions, to the data it reaches | The `Acts on` column of `Permissions` |

A cell of the matrix is a **scope**, the rows the role does the action on. The four mean the same in every
product, whether or not it writes the three ([`MKT-41`](../market/access-scopes.md)):

| Scope | The rows |
|---|---|
| `yes` | Every row, of every person and group; also an action on no row, such as signing up |
| `own unit` | Those of a group in which the person holds that role. Used only when the product has teams or areas; on screen it takes the unit's own name (*of their clinic*). `group`, its old name, still reads ([`DEC-60`](../../decisions/DEC-60-names-and-code.md)) |
| `own` | Those whose `person` is them; the rest of their group's are not |
| `no` | None |

A person may hold several roles, and may do what any of them permits. A group's rows are reached only
through `own unit` in a role held in it, or through `yes`. Any other value is loose, in a PRD's matrix too:
read as a `no`, it would hide what someone believed they had written.

*Protected by* and the owner answer different things: who reaches a table and how, and whose its rows are.
A table only the server reaches may still hold a person's rows. A guest, who belongs to no group, needs
nothing more: what they reach is `shared`, or theirs as a `person`.

A table with several policies has a row for each: one that says its owners is enough, and two that say
different ones are loose.

All three are optional. One that is written, a column or the table, is written in every row. Loose
([`RULE-27`](../rules/writing.md#rule-27)): a blank cell; a role of `Permissions` missing from `Roles`; a
group no entity defines; a table `Tables` does not list; `own unit` in a role held `everywhere`; `own` or
`own unit` on tables whose `Owner` names no person, or no group. Roles each group makes for itself are not
covered: `Permissions` names its roles.
