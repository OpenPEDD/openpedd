---
title: "DEC-63 · The technical defaults of the template, the checks and the packages"
description: Ten details settled at once, from how the stack is detected to how a package is published
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-63 · The technical defaults of the template, the checks and the packages

**Closes:** `Q-22`, `Q-24`, `Q-25`, `Q-26`, `Q-27`, `Q-28`, `Q-35`, `Q-36`, `Q-37`, `Q-38` · **Date:** 2026-12-20

| # | Decided | Why |
|---|---|---|
| 1 | **The stack is detected with Specfy's Stack Analyser**, tried on Reclee first ([workspace](../modules/workspace/prd.md#the-stack)) | It knows over 700 technologies; rules of our own would be behind |
| 2 | **`pedd init` commits nothing and creates no branch**: it prints the commands ([writing safely](../modules/workspace/prd.md#writing-safely)) | What it wrote is reviewed first |
| 3 | **No approval of its own from accessibility, content or brand** besides the merge's ([the team](../modules/workspace/team.md)) | Their findings already reach the merge, through the judges and `verify`'s comment |
| 4 | **A write made offline is retried by hand** ([`RULE-47`](../foundations/rules/mobile.md#rule-47)) | A queue needs conflict handling; it waits for a product that works offline |
| 5 | **A product ships a web app manifest and no service worker** ([`RULE-47`](../foundations/rules/mobile.md#rule-47)) | It can be installed; a service worker only serves offline work |
| 6 | **Claude Design draws the boards first**; HTML templates when it cannot read the data ([the style](../modules/design/style.md#drawing-it)) | The canvas is where a person compares |
| 7 | **The checks also run on each push to the base**; a merge queue where the plan allows it and several PRs merge a day ([`ARCH-11`](../foundations/architecture/pipeline.md)) | A break between two green PRs is seen at once |
| 8 | **Actions are pinned by commit, and Dependabot keeps them and npm current.** Its branches enter as a `chore` to the base; a `claude/` branch is renamed before its PR ([`ARCH-06`](../foundations/architecture/branches.md#the-branch)) | A tag can be moved to other code |
| 9 | **Each version has its tag, `<package>@<version>`, and its release; npm is published only from GitHub**, with provenance, once the MVP ships (`Q-14`). Kevin and Nacho own it there ([`ARCH-08`](../foundations/architecture/release.md#a-package)) | Nobody publishes from their machine, and anyone can check which commit a package came from |
| 10 | **The template ships a PR template** with the `Spec` section and the `Chain:` line ([`ARCH-06`](../foundations/architecture/branches.md#the-pull-request-to-the-base)) | The section the check asks for is already there |
