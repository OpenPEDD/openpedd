---
title: How scaffolding tools get their template
description: MKT-27 · Where create-next-app, create-turbo, degit, Spec Kit, OpenSpec, Copier, Nx, Yeoman and BMAD take a project template from, how its version is tied to the tool's, and what the project records for a later update. Surveyed 2026-12-01
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# MKT-27 · How scaffolding tools get their template

Surveyed on 2026-12-01 from each tool's source or npm tarball; versions from `npm view` that day.
*Unverified* marks what no source confirmed.

| Tool | Where the template comes from | Tied to the tool's version | Offline | Recorded in the project | Breaks when |
|---|---|---|---|---|---|
| create-next-app 16.4.6 | Its own templates bundled in the package; `--example` downloads `vercel/next.js` at `canary` | Bundled: yes. Examples: never, always `canary` | Bundled: yes | Only the `next` version in `package.json` | `canary` runs ahead; the existence check hits GitHub's 60 requests an hour without a token |
| create-turbo 2.11.13 | Nothing bundled: a shallow clone of `vercel/turborepo`, a `main` tarball as fallback | No: `main` | No | Nothing (*unverified*) | `main` drifts; it reads `GITHUB_TOKEN` and `HTTPS_PROXY` |
| degit 3.10.1 · tiged 2.12.8 | A tarball of `user/repo#ref` | The ref given; the latest commit without one | From its cache | Nothing | A stale cache (tiged's README); tiged 3 stuck at a release candidate |
| Spec Kit 1.4.5 | **Bundled in the package since v0.4.0 (2026-03)**; before, the latest GitHub release's zip | Bundled: yes. Before: "latest", not its own version | Yes; `--offline` and `--github-token` are now no-ops | `.specify/init-options.json`, `.specify/integration.json` with its version | Before bundling: 403s behind shared IPs (#273), blocked egress on closed networks (PR #1803) |
| OpenSpec 2.2.0 | Bundled: the templates are strings in its build | Yes | Yes | `generatedBy: <version>` in each file; `update` compares the bodies too, since a version alone missed hand edits | A file edited by hand |
| Copier | A git repo; its versions are its tags | `_commit`: the tag generated from | Needs the clone | `.copier-answers.yml`: `_commit`, `_src_path`, the answers | `update` regenerates the old tag to diff: it must still be reachable |
| create-nx-workspace 24.1.0 | Presets: generators bundled in `@nx/*` at its own version; `--template`: a `main` archive | Presets: exactly. Templates: a branch | Presets: with an npm cache (*unverified*) | The `nx` versions in `package.json` | Blocked egress (403, 407, 429), named apart in its errors |
| Yeoman · cookiecutter | Yeoman: bundled in the generator's npm package. Cookiecutter: a git clone at a ref | Yeoman: the package's. Cookiecutter: the ref | Yeoman: yes | `.yo-rc.json`; cruft's `.cruft.json` with the commit | No update of their own |
| BMAD 7.1.0 | `npx skills add owner/repo/path[#ref]` per module, from GitHub | No: the default branch unless a ref | No | `skills-lock.json`: source and ref per skill | The default branch drifts |

## What it shows

| Finding | From |
|---|---|
| A tool that fetches from GitHub takes a branch (`canary`, `main`, "latest"), never the tag of its own version: the template drifts from the tool | create-next-app, create-turbo, Nx, BMAD |
| **The spec workflows bundle**: Spec Kit moved its templates into its package after rate limits and closed networks broke `init`; OpenSpec always did | Spec Kit, OpenSpec |
| A later update needs what was installed: a version alone misses hand edits; a hash or the content per file finds them | OpenSpec, Copier |
| A tool that fetches handles tokens and proxies, and tells "not found" from "blocked" | create-turbo, Nx |
