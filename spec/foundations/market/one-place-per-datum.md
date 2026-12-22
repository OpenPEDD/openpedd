---
title: One place per datum
description: MKT-45 · Where tools keep the actions apart from who may do them, how modules are cut against screens, where display formats live, and how tools detect what is written twice. Surveyed 2026-12-21
owner: Kevin
version: "1.0"
updated: "2026-12-21"
---

# MKT-45 · One place per datum

Surveyed on 2026-12-21, from each source's own docs, read that day. What could not be read is said so. Not
repeated here: access scopes ([`MKT-41`](access-scopes.md)), UML's state machine ([`MKT-14`](modeling-standards.md)),
screen-first methods ([`MKT-38`](screen-first.md)), views from one model ([`MKT-12`](view-generation.md)), glossaries and
rules ([`MKT-43`](glossary-and-rules.md)).

## Actions and who may do them [#actions]

| Source | What it does | Read at |
|---|---|---|
| **Microsoft Dataverse** | A role is a set of privileges per table (Create, Read, Write…), each at an access level. The privileges are a fixed vocabulary of the table; the role only sets levels. Forms carry no roles | `learn.microsoft.com/power-platform/admin/security-roles-privileges` |
| **Cedar** | Actions are defined once, in the schema; policies are separate documents that join principal, action and resource | `docs.cedarpolicy.com/overview/terminology.html` |
| **Cerbos** | A rule is actions, an effect, roles and an optional condition, in policy files apart from the code. *Own* is a condition or a derived role, not part of the action | `docs.cerbos.dev/cerbos/latest/policies/resource_policies` |
| **OpenAPI 3.1** | Operations are defined in `paths`; security schemes once in `components`, referenced by each operation | `spec.openapis.org/oas/v3.1.0.html`, read in part |
| **XState** | A guard is a true or false check of context and event. No actor on a transition: who may send the event is outside the machine | `stately.ai/docs/guards` |

**Not read:** UML 2.5.1 (the OMG file refused the request; [`MKT-14`](modeling-standards.md) already reads it as trigger, guard
and effect, with no actor), Salesforce, OPA, Oso, Volere, Cockburn, IEEE 830 and ISO 29148.

## Modules and screens [#modules]

| Source | What it does | Read at |
|---|---|---|
| **Spring Modulith** | A module is a unit of functionality with an API and internals. Nothing about screens | `docs.spring.io/spring-modulith/reference/fundamentals.html` |
| **Shopify's monolith** | Components implement subdomains of commerce, each with a team that stewards it; storefront components face outward | `shopify.engineering/shopify-monolith` |
| **ABP** | An application module groups entities, services, database, APIs and UI: one module owns several screens | `abp.io/docs/en/abp/latest/Module-Development-Basics` |
| **Martin Fowler, Bounded Context** | Contexts are cut by model and language, mostly by people; screens are not discussed | `martinfowler.com/bliki/BoundedContext.html` |

**Not read:** Packwerk, Odoo.

## Display formats [#formats]

| Source | What it does | Read at |
|---|---|---|
| **Microsoft Writing Style Guide** | Writing guidance for en-US numbers, dates and phones; other regions go to each locale's style guide | `learn.microsoft.com/style-guide/numbers` |
| **GOV.UK style guide** | Editorial style for en-GB: *4 June 2017*, *5:30pm*, *£75.50*, *020 7946 0457*. For authors, not a business rule | `guidance.publishing.service.gov.uk/…/a-to-z-style-guide` |
| **IBM Carbon** | Almost nothing; points to IBM Style | `carbondesignsystem.com/guidelines/content/numbers-and-dates` |
| **Unicode CLDR** | Date, number, currency and unit formats vary by language and region; CLDR holds them per locale | `cldr.unicode.org` |
| **`Intl.NumberFormat`** | The locale sets the conventions; `currency` sets symbol, place and decimals; `unit` the units | `developer.mozilla.org/…/Intl/NumberFormat` |
| **FormatJS, next-intl** | Named formats in the configuration, on top of `Intl`, overridden per call; dates kept as ISO 8601 | `formatjs.github.io/docs/intl`, `next-intl.dev/docs/usage/dates-times` |

**Not read:** Atlassian and Polaris (their pages moved), Material 3 (nothing on formats), SAP UI5, ECMA-402, CLDR's
person names and addresses. `Intl` has no address formatter; phones need a library.

## Writing once and detecting twice [#twice]

| Source | What it does | Read at |
|---|---|---|
| **Sphinx glossary** | A term is referenced with `:term:`; a term defined twice warns, case-insensitive since issue #7418 | `sphinx-doc.org` (directives), `github.com/sphinx-doc/sphinx/issues/7418` |
| **DITA conref** | Content is pulled from one source into other topics; a copy made by hand is not detected | `docs.oasis-open.org/dita/…/conref.html` |
| **dbt docs blocks** | A block is written once and reused with `doc()`; names are unique | `docs.getdbt.com/docs/build/documentation` |
| **Backstage, Structurizr** | An element is referenced by its identity; one model, many views | `backstage.io/docs/features/software-catalog/references`, `docs.structurizr.com/dsl/language` |
| **Vale** | `repetition` finds a repeated word in one file; nothing across files | `docs.vale.sh/checks/repetition` |
| **jscpd** | Finds clones by tokens, Markdown included; its docs advise baselines because of noise | `github.com/kucherenko/jscpd` |
| **SKOS** | One preferred label per language per concept; the definition hangs from the concept | `w3.org/TR/skos-reference` |

**Not read:** AsciiDoc and Antora includes, Spectral's rules, ISO 704 and ISO 1087.

## Findings [#findings]

| Finding | From |
|---|---|
| The actions are defined once, with what they act on; who may do each is a separate artifact | Dataverse, Cedar, Cerbos, OpenAPI |
| A state machine reacts to an event; whether someone may send it is checked outside it, or in a guard | XState; UML through MKT-14 |
| No source maps one module to one screen; a module owns entities and behavior, and its UI is one of its parts | Spring Modulith, Shopify, ABP, Fowler |
| A format is locale data or an author's guideline per region, never a business rule; code formats through `Intl` | CLDR, MDN, FormatJS, Microsoft, GOV.UK |
| The checks that exist key on an identity or a place; none detects a definition copied by hand, and text similarity is noisy on prose | Sphinx, dbt, Backstage, Vale, jscpd |
| A glossary entry is read in place: an empty line next to a link loses it as a lookup | Sphinx, SKOS; our reading, not a stated rule |
