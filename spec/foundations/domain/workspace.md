---
title: Workspace
description: ENT-16 · The repos of a project and how they connect
owner: Kevin
version: "1.17"
updated: "2026-12-22"
---

# ENT-16 · Workspace

A workspace is the repos of one project: **one monorepo by default**, with the spec, the apps and the
shared packages ([`DEC-22`](../../decisions/DEC-22-monorepo-default.md)). It is declared in
`workspace.yaml` at the root of the monorepo (`mono`) or of the spec repo (`split`). How the repos are created and published is in
[`ARCH-03`](../architecture/workspace.md) and [`modules/workspace`](../../modules/workspace/prd.md).

| Field | What it holds |
|---|---|
| `project` | The name, used as the repo prefix: `reclee` |
| `mode` | `mono` (default: one repo with `spec/`, `apps/` and `packages/`) or `split` (several repos, for the cases in [`ARCH-03`](../architecture/workspace.md#split)) |
| `language` | The language of the prose. Names are always in English ([`RULE-05`](../rules/writing.md#rule-05)) |
| `repos` | `spec`, `help`, `docs`, `code` (one or more) |
| `paths` | `spec`: the folder of the spec, `spec` by default. `pedd` and OpenPEDD Cloud read the spec there, on the base branch |
| `components` | Each app and package, its repo and path, and the modules it implements |
| `run` | How to run it locally, and the name of the test user's variable |
| `tools` | The tool chosen for each capability a stage needs |
| `references` | Other specs this one builds on, read-only |
| `publish` | Which artifacts the project has, and where each is published |
| `locales` | The languages of the product's interface. The first is the base, always `en`; `init` asks for the others, proposing the prose's `language`. Each one is a column of the `Glossary` ([`DEC-21`](../../decisions/DEC-21-i18n-from-day-one.md), [`DEC-33`](../../decisions/DEC-33-names-per-locale.md)) |
| `environments` | Where code runs, in order; one marked `public` |
| `branches` | The base, and the name of each kind of branch ([`ARCH-06`](../architecture/branches.md#configuration)) |
| `models` | The model profile and overrides ([`DEC-07`](../../decisions/DEC-07-models.md)) |
| `stages` | Per-stage settings, and whether the optional `publish` and `measure` are on ([`DEC-48`](../../decisions/DEC-48-lean-cycle.md)) |
| `runners` | Where each stage runs: `local`, `cloud` or `self-hosted`, its environment and how many in parallel ([`ARCH-12`](../architecture/running.md#where-agents-run)) |
| `review` | What blocks a change, whether the judges run on every PR ([`ARCH-13`](../architecture/review.md)), and the `licenses` a person accepted, each with its reason ([`ARCH-32`](../architecture/code-review.md#the-fixed-checks)) |
| `budgets` | Token budgets per layer (`foundations: 2000`), or per folder by its path in the spec (`foundations/business-map/: 8000`); the longest path that matches wins ([`RULE-04`](../rules/writing.md#rule-04)) |
| `pieces` | The weight in credits of each [piece kind](trace-event.md#pieces) of the project's sizing catalog: `form.compound: 2`. `pedd time` reads hours per credit from it |
| `team` | Who holds each [role](team-role.md) of the team: per GitHub login, the git `email` and the `roles`. The gates and `pedd time` read it ([the team](../../modules/workspace/team.md)) |
| `views` | The files in the code a view reads instead of a table in the spec: `security.permissions`, `security.policies`, each a path and its format ([`ENT-02`](foundation.md#tables-the-views-read)); `data-model`, the tables: a path, the ORM as its `format` (`drizzle` or `prisma`), `schemas` (`[public]` by default) and `comments`, the folder of SQL migrations when it is another ([`DEC-71`](../../decisions/DEC-71-schema-read-from-the-orm.md), [`DEC-72`](../../decisions/DEC-72-prisma-read-from-contract-or-schema.md)) |
