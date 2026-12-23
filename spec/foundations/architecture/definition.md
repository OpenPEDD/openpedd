---
title: Guided definition
description: ARCH-18 · The minimum each scope needs to be defined, who answers each item, and the conversation that fills it until it is complete
owner: Kevin
version: "1.13"
updated: "2026-12-23"
---

# ARCH-18 · Guided definition

A client says what they want in a conversation. The agent takes notes, asks only what is still
missing, **counts how complete the definition is** against the minimum its scope needs, and ends with
a summary the client confirms ([`DEC-20`](../../decisions/DEC-20-definition-chat.md)). It runs with
`/specify-interview`; what it leaves is what `specify` writes the PRD or its edit from, on the change branch. **It starts from the
client's stage** ([`DEC-31`](../../decisions/DEC-31-client-stages.md)): the `stages` view says which one, and
what is next in it; a later stage is not opened until the current one is done.

## The minimum map

The map is **not a list of its own**: each item is something the spec already requires, here with
who answers it. **Client**: asked. **Proposed**: the agent proposes, the client confirms it in the
summary. **Team**: answered by the product engineer while `specify` writes the PRD, all at once with a recommendation each ([`RULE-26`](../rules/cycle.md#rule-26)), never asked of a client.

**A product**, before its first module: the items of [the map of a definition](definition-map.md#the-items), **in the
order each one opens**. When the business already works, its `Business Map` is drawn right after the goal and the
roles (`/specify --business`, [map](../../modules/map/prd.md#business-mode)), and every item below it already answers
is dropped, citing it. An item that stays unanswered is *deferred* on purpose, or the ones that need it wait:

| Item | What is asked | Answers |
|---|---|---|
| [Goal](items/goal.md) | What [its form](items/goal.md#the-form) asks: the problem, the audience and its languages (`locales`, [`DEC-21`](../../decisions/DEC-21-i18n-from-day-one.md)), the job the product is hired for, what is left out, how it is paid for, and the north-star metric | Client; the metric is proposed, from the goal. Its targets close after the *Initial Assessment* |
| [Roles](items/roles.md) | Who takes part, and what each one answers for | Client |
| [Initial Assessment](items/initial-assessment.md) | How the organization works today: the pieces every client answers, in order ([`DEC-30`](../../decisions/DEC-30-discovery-before-prds.md)). *Not applicable* when the business is born with the project | A product engineer, from calls, documents and the industry's glossary |
| [Processes](items/processes.md) | How the work will be done with the system: what starts each process, who answers for it and who takes part, the result it leaves and the objective it serves | Proposed from the assessment; the client confirms |
| [Glossary](items/glossary.md) | What each thing is called | Client, in their words; the agent names them in code |
| [Rules](items/rules.md) | What must always hold, where it comes from, and what happens when it does not | Client; those of the industry are proposed |
| [Entities](items/entities.md) | The things it handles, and the states they go through | Client, in words; the agent models them |
| [General Requirements](items/general-requirements.md) | How many people and how much work at once, how long it may be down, and which personal data it keeps, why and for how long | Client; the numbers and how each is measured are proposed |
| [Brand](items/brand.md) | *I have one* (a link, files), *make one*, or *later*; only with screens. It needs the goal alone, so it may be asked right after it | Client; *make one* starts with a brief and ends in a direction the client picks ([`DEC-52`](../../decisions/DEC-52-brand-before-prds.md)); *later* marks it `pending` |
| [Design System](items/design-system.md) | Nothing: its base comes from the brand | Team |
| [Use Cases](items/use-cases.md) | What each person does with the system, from start to end; the list is read back | Proposed from [its four sources](items/use-cases.md#sources); the client confirms the list, the team sizes it |
| [Modules](items/modules.md) | The areas, one line each | Proposed by grouping the use cases, read back as a list; **closed after the screens are walked** ([`DEC-54`](../../decisions/DEC-54-screen-map-before-prds.md)) |
| [Screens and Navigation](items/screens-and-navigation.md) | What each role opens, and how it gets there; only with screens | Proposed; the client walks each role's day and clicks it ([`ARCH-30`](screens.md)) |
| [Permissions](items/permissions.md) | What each role can do, on which rows | Client |
| [System Structure](items/system.md) · [Environments](items/environments.md) · [Authentication](items/authentication.md) · [Data](items/data.md) | How it is built. Of the client, only how people expect to sign in, and any technology or budget that is fixed | Team |
| [Integrations](items/integrations.md) | Outside services: payments, email, sign-in, and whether there is access to each | Client names the need; the provider is proposed |
| [Seed Data](items/seed-data.md) | What is brought in from before, and who validates it. *Not applicable* when there is nothing to bring | Client |

The [PRD](items/prd.md) is the one item left: it is written one module at a time, with the items below.

**A module**, one item per section of its PRD ([modules](../../modules/README.md)):

| Item | Answers |
|---|---|
| Frame: who, what starts it, how it ends | Client |
| Metric: the target | Client; the event that measures it is proposed |
| Appetite and `Out of scope` | Client |
| Main flow: its goal, what is already true, who starts it and who else takes part | Client |
| Alternate and exception flows, each with its steps and how it ends | Proposed from the main flow; the client confirms |
| Who can do each action | Client |
| What each screen shows | Client; the copy is proposed |
| Acceptance criteria | Proposed from the flows, shown as examples; the client confirms |
| Test data | Client gives examples that look real |
| Variations: plans, flags | Client, if plans differ |
| Requirements in EARS, `NFR` numbers, contracts, states | Team |

**A request** fills the module items it touches, plus: the five answers that make it
[ready](requests.md#ready), from the client;
**what has to exist first**, from each requirement's `depends_on` ([`ENT-03`](../domain/requirement.md)),
confirmed by the client; and how to tell it works, as examples that become its criteria.

**Conditions come first**: screens, personal data, payments. Each answer switches the items above on or
off.

## The conversation

**It is for new clients.** In the team, whoever knows the product goes straight to the PRD with `/specify`
([`DEC-61`](../../decisions/DEC-61-requests-ideas-interview.md)).

1. **The person's own account first**: *"tell me what you need, as you would tell a colleague"*, then the last time it really happened, start to end, by text or voice. No question comes before it. The agent reads it back in three lines.
2. **The scope**: a product, a module or a request, and its conditions.
3. **Computes the map**, and drops what is already answered: by the spec, citing the ID; by the code, citing the file ([`RULE-21`](../rules/cycle.md#rule-21)).
4. **Asks** as [`DEC-20`](../../decisions/DEC-20-definition-chat.md) says: two or three questions per turn, one topic, each with its options, a recommendation and why it matters, in the client's words ([`RULE-20`](../rules/cycle.md#rule-20)). What switches other items on or off goes first.
5. **Writes as it goes**, to the [request](../domain/request.md) while it is one, in the Cloud or in its issue; and to `changes/<DEV>/definition.md` on the branch when a team defines a development with none ([`ARCH-21`](requests.md)): each item with [its state](checklist.md#settled) the client's own words, and where it comes from: **told** (said on their own), **asked** (the answer to a question) or **proposed** (the agent's, accepted). A step nobody confirmed is *missing*, never *answered*. A restart resumes from it.
6. **Shows the count and the next step** when an item closes, and every few turns: *9 of 14 · missing: payments, roles* ([`ARCH-37`](checklist.md#next-step)).
7. **Ends** when nothing is missing, or when the client stops and is told what is. The summary keeps what the client said apart from what was assumed and what was deferred; the client confirms it.
8. **Hands over**: `/specify` writes the PRD or its edit from the notes, the `spec-judge` runs, and the product engineer answers the Team items.

## The file [#the-file]

`changes/<DEV>/definition.md`, read and written by the reader ([`ARCH-20`](reader.md)). Its frontmatter:

| Field | Holds | Written when |
|---|---|---|
| `status` | `draft` · `confirmed` · `agreed` ([`DEC-27`](../../decisions/DEC-27-request-agreed.md)) | Born `agreed` from an agreed request. The other two: a development defined on its branch, and requests [from before](requests.md#before) |
| `agreed` | `by`, the builder's name, and `at`, the date and time | The builder takes it |
| `prds` | The paths of the PRDs the client confirmed it touches | The client confirms, or an edit changes them |

The body holds each item of the map with its state and the client's words, then the summary. Once
`agreed`, it changes only through an edit branch ([`ARCH-21`](requests.md#edit-branch)).

## Free and Cloud

| | Runs |
|---|---|
| Framework | `/specify-interview` in the team's agent; the notes in the change |
| OpenPEDD Cloud | The same conversation as a chat for the client, with voice, and the map of each product with the state of every item (`openpedd-cloud`) |
