---
title: The team
description: Stage 0 · The roles a product needs, who holds each in workspace.yaml, how init recommends and asks them, the check that keeps it right, who approves each step, and human time by role
owner: Kevin
version: "1.4"
updated: "2026-12-20"
status: draft
---

# The team

What a role is, and the thirteen a team has, is [`ENT-24`](../../foundations/domain/team-role.md); why,
[`DEC-44`](../../decisions/DEC-44-team-roles.md). This document is where a project says who holds each
one, and what reads it.

## Who holds each role [#who-holds-each-role]

`workspace.yaml` `team` ([`ENT-16`](../../foundations/domain/workspace.md)), one line per person:

```yaml
team:
  kevinchenar: { email: kevin@studio.test, roles: [product-engineer, product-manager] }
  figueroaignacio: { email: nacho@studio.test, roles: [product-designer, design-engineer] }
```

| Part | Is | Read by |
|---|---|---|
| The key | Their GitHub login | The approvals: who may `/approve` ([`ARCH-13`](../../foundations/architecture/review.md#the-persons-last-step)) |
| `email` | Their git `user.email`, the `actor` of their events | `pedd time` |
| `roles` | One or more `key`s of [`ENT-24`](../../foundations/domain/team-role.md#the-roles) | Both |

The team changes by PR, like the rest of `workspace.yaml`. A person's own name never goes here: the
login and the email are what the tools already record.

## The roles a product needs [#the-roles-a-product-needs]

`init` recommends them from what the folder has, each with what asked for it:

| The folder has | Recommended |
|---|---|
| Anything: every product | `product-manager` · `engineer` |
| Screens: a component on a web or mobile framework (Next, React, Vue, Svelte, Angular, Astro, React Native, Expo), or a new product | `product-designer` · `frontend-engineer` · `design-engineer` · `user-researcher` · `accessibility-specialist` · `qa-engineer` |
| Words in more than one locale, or a help center (`apps/help`) | `content-designer` |
| A public site (`apps/landing`, or a new product) | `brand-designer` |
| A component catalog: Storybook, or a `ui` package | `design-systems-engineer` |
| Product analytics (PostHog, Vercel Analytics, Mixpanel, Amplitude, Segment, GA4, Plausible) | `performance-analyst` |

## What `init` asks [#what-init-asks]

When it writes `workspace.yaml`, with a person at the keyboard:

| It asks | Proposing |
|---|---|
| The GitHub login of each person who committed in the last 180 days, most commits first; in a new repo, the git user | The login GitHub's noreply address names, or the email's local part; `-` leaves the person out |
| Their roles | Alone, or the first: `product-engineer`; each other: `engineer`. The question lists the recommended roles nobody holds yet; a role `ENT-24` does not list is asked again |
| Anyone else, as `login:email` | Nobody |

The report lists each person with their roles, and **the recommended roles nobody holds**, each with
why; a `product-engineer` covers them meanwhile. The accessibility, content and brand roles approve nothing
apart from the merge: their findings reach it through the judges and `verify`'s comment ([`DEC-63`](../../decisions/DEC-63-technical-defaults.md)). With `--yes` it names nobody, since a login is not
guessed into a file unread: `team` stays empty, and the report lists the recommendation and the
question as not run.

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Status |
|---|---|---|---|---|---|
| `FR-WSP-14` | When `pedd check` runs and `workspace.yaml` has `team`, the system shall fail on a person with no role, a role `ENT-24` does not list, and an email two people share | An approval or an hour given to a role nobody can hold is lost | Team | `AC1` | `draft` |
| `FR-WSP-15` | When `pedd time` runs, the system shall show the hours by role: a message's time goes to the roles of its person that work in the step's stage, split evenly; outside a step, or when none works there, among all of theirs; a person not on the team, to `no role` | Calibrating the work by who did it, never ranking people | Team | `AC1` | `draft` |
| `FR-WSP-17` | When `init` runs, the system shall recommend the roles the product needs from what the folder has, as [the roles a product needs](#the-roles-a-product-needs) says, each with what asked for it, and report those nobody holds | A team sees the work it has nobody for before it is missed | Team | `AC1` | `draft` |
| `FR-WSP-18` | When `init` writes `workspace.yaml` with a person at the keyboard, the system shall ask who holds each role as [What `init` asks](#what-init-asks) says, and write `team`; with `--yes`, write nobody | An approval and an hour need a person behind each role | Team | `AC1` · `AC2` | `draft` |
| `FR-WSP-16` | When a person comments `/approve` on a PR, for its definition or its merge ([`ARCH-06`](../../foundations/architecture/branches.md#the-pull-request-to-the-base)), the system shall count it only from a member who holds one of the roles that approve that step ([`ENT-24`](../../foundations/domain/team-role.md#the-roles)); when nobody on the team holds one, from any member, saying on the PR which role was missing | The one who owns the work decides it; a small team is never stopped | Team | `AC1` · `AC2` | `draft` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-WSP-14.AC1` | `team` with a role `ux-ninja`, a person with no role, and two people with one email | `pedd check` | It fails on each of the three, naming the person |
| `FR-WSP-15.AC1` | Kevin, `product-engineer` and `product-manager`, specifying; Nacho, `product-designer` and `engineer`, designing; someone not on the team | `pedd time` | Kevin's time splits between his two roles; Nacho's goes to `product-designer` alone; the other's to `no role` |
| `FR-WSP-17.AC1` | A product on Next with Storybook, PostHog and the locales `en`, `es` | `pedd init --yes` | It recommends `product-designer` for Next, `design-systems-engineer` for Storybook, `performance-analyst` for PostHog, `content-designer` for two locales; `team` stays empty |
| `FR-WSP-18.AC1` | Two people committed, one from GitHub's noreply address | `pedd init`, answering their roles and one more person | `team` holds the three, the login read from the noreply address; the report lists the recommended roles nobody holds |
| `FR-WSP-18.AC2` | An answer `ux-ninja`, and `-` for a person | `pedd init` | The roles are asked again; the person left out is not in `team` |
| `FR-WSP-16.AC1` | A team with a `product-designer`, and the merge of a change with screens | The `engineer` comments `/approve` | It does not count; the designer's does |
| `FR-WSP-16.AC2` | A team with no `product-designer` | Any member comments `/approve` on the merge of a change with screens | It counts, and the PR says the role was missing |

## Next

`/approve` is counted by the pipeline once it reads `team` (`FR-WSP-16`); until then the repository's
branch rule decides who approves: one approval, dismissed on each push, none for a team of one
([`ARCH-06`](../../foundations/architecture/branches.md#protecting-the-base)).
