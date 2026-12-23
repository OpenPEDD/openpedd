---
title: Business modules
description: The definitions of modules any business needs, defined once and adapted by each project
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# Business modules

**A module any business needs is defined once, and each project adapts it by answering its questions**
([`DEC-78`](../spec/decisions/DEC-78-module-templates.md)). Before defining a module, look here.

| Module | Folder | State |
|---|---|---|
| Sales: pipeline, companies, people, history, documents | `sales/` | Next, once its first product approves it |
| Finance: charges, monthly revenue, projection | `finance/` | Next, with sales |
| Users and permissions | `users/` | After those two |

## What each one holds

| File | Holds |
|---|---|
| `README.md` | What it is for, when **not** to use it, the entities it owns, and which other modules it needs |
| `questions.md` | What changes in each business: below |
| `prd.md`, and one per topic | The PRD in the framework's form, with its requirements and criteria |
| `entities.md` | Each entity with its fields and states |
| `permissions.md` | Each action, and who usually has it |
| `processes.md` | The processes it takes, step by step |
| `measures.md` | What says it works, and how it is measured |

## The questions

A table, in the order they are asked. Ten at most: what almost nobody changes is an answer already written, not a question.

| Column | Holds | Example |
|---|---|---|
| Question | In the words of who runs the business | *Which steps does a sale of yours go through?* |
| If they do not know | The usual answer, and why | New, contacted, proposal sent, won, lost |
| What it changes | The requirements, entities or states to adapt | The states of the opportunity |

## How one is used

1. The template is copied into the project's spec: its PRDs to `modules/<module>/`, its entities, permissions and processes to their place.
2. Its questions are asked, and each answer changes what it says.
3. What the business does not need is taken out, and every ID becomes the project's.
4. The PRD's frontmatter keeps where it came from: `template: sales@1.0`.
5. From there it goes as any definition: the client approves it.

A newer version of the template changes nothing in the project. Whoever maintains it reads what is new and decides.

## How one is written

| Rule | Why |
|---|---|
| It comes out of a module already defined and used in a product | It has met a real business |
| Nothing of a client: no data, name, figure or rule | It is public |
| What only that product has is taken out, or becomes a question | Another business does not have it |
| It has a version, and says what changed | A project knows what it came from |
