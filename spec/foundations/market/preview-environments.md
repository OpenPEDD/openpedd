---
title: Preview environments
description: MKT-40 · How Vercel, Netlify, Render, Cloudflare Pages, Fly.io, Heroku and GitHub Environments give each pull request its preview, how Supabase, Neon and PlanetScale branch its data, and the traps. Surveyed 2026-12-09
owner: Kevin
version: "1.0"
updated: "2026-12-09"
---

# MKT-40 · Preview environments

Surveyed on 2026-12-09, from each platform's own docs, read that day. Marked *inferred*: not stated on
the pages read.

## Hosting

| Platform | Created on | Link on the PR | Access | Its own secrets | Data | On close | Source |
|---|---|---|---|---|---|---|---|
| **Vercel** | Each push to a branch that is not production, each PR | Branch URL and commit URL, in a PR comment | **Protected by default** (Vercel Authentication); a password is paid | A Preview scope, overridable per branch; a project's first deploy uses production's | Not managed | Kept, by retention (*inferred*) | `vercel.com/docs/deployments/environments`, `/docs/deployment-protection` |
| **Netlify** | Each PR | `deploy-preview-<n>--<site>.netlify.app`, a status and a comment | Optional password, `noindex` | Per deploy context | Not managed | Kept 30 days (90 paid) | `docs.netlify.com/deploy/deploy-types/deploy-previews/` |
| **Render** | Each PR, or `[render preview]` in its title | A status | Not documented | `previewValue` per variable; `sync: false` secrets not copied | **Copies of the datastores, empty**; seeded once by `initialDeployHook` | **Destroyed on merge or close**; `expireAfterDays` | `render.com/docs/preview-environments` |
| **Cloudflare Pages** | Each PR and branch push | Check runs; a branch alias | **Public by default**; Cloudflare Access optional | Per production and preview | Not managed | Kept 30 days | `developers.cloudflare.com/pages/configuration/preview-deployments/` |
| **Fly.io** (GitHub Action) | PR opened, pushed, closed | `pr-<n>-<owner>-<repo>.fly.dev`, through a `review` environment | Not documented | Passed by hand | One app, no other resource | The `closed` event handled (*inferred*: destroyed) | `docs.fly.io/blueprints/review-apps-guide` |
| **Heroku** Review Apps | PR opened | Random URL; a predictable one warns of subdomain takeover | Team roles | Review config vars | Add-ons per app, seeded by `postdeploy`; copying a full database not supported | **Destroyed on close**; stale ones after 1 to 30 days | `devcenter.heroku.com/articles/github-integration-review-apps` |
| **GitHub Environments** | A job that names the environment | The deployment URL | Required reviewers, no self-approval (Enterprise on private repos) | Environment secrets, only after a reviewer approves | — | — | `docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments` |

## Data

| Product | Created on | Data | On close | Source |
|---|---|---|---|---|
| **Supabase Branching** | PR, by the GitHub integration | Its own instance, schema from the repo's migrations, **no data** unless a seed file or "Include data"; auth secrets as placeholders | Deleted on merge or close; billed per hour, outside the Spend Cap | `supabase.com/docs/guides/deployment/branching` |
| **Neon** | Vercel integration or a GitHub Action | **A copy-on-write copy of the parent, data included**; schema-only branches (beta) "when your data is confidential" | The Action deletes it on close; through Vercel it "can delay branch deletion by months" | `neon.com/docs/guides/branching-intro`, `/branching-schema-only` |
| **PlanetScale** | By hand or CLI | Schema only; data through a restore | By hand | `planetscale.com/docs/vitess/schema-changes/branching` |

## What it leaves for OpenPEDD

| Found | Taken |
|---|---|
| Every platform gives a PR its own URL and its own set of variables, and shows it on the PR | The preview is per PR, its link on the PR |
| Vercel, Netlify, Cloudflare and Fly manage no data: a preview uses whatever database its variables name, production's included | The preview names its own datastore, never production's |
| Cloudflare is public by default; Netlify, Render and Fly protect nothing by default | Access to the preview is protected |
| Fork builds can read the variables when protection is off; GitHub withholds secrets until a reviewer approves | A PR from a fork gets no secrets until an approver allows it |
| Neon copies the parent's data, real personal data included | The datastore is filled by a seed with made-up data |
| Vercel, Netlify and Cloudflare keep a preview after the PR closes; per-second compute keeps billing | The preview is destroyed when the PR merges or closes, at the smallest size |
