---
title: "DEC-65 · The framework is public under its licenses, and the code review's tools, frequency and safeguards are set"
description: Closes Q-39 to Q-42; supersedes DEC-11 on when the framework's repo is public
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-65 · The framework is public under its licenses, and the code review's tools, frequency and safeguards are set

**Closes:** `Q-39`, `Q-40`, `Q-41`, `Q-42` · **Supersedes:** [`DEC-11`](DEC-11-visibility.md), on when the repo is public · **Date:** 2026-12-20

| Decided | Why |
|---|---|
| **The repo stays public**, with `LICENSE` (Apache-2.0) at its root and `spec/LICENSE` (CC BY 4.0), as [`DEC-02`](DEC-02-licenses.md) set | It was already public; with no license nobody may use it. Apache-2.0 grants no use of the name, and the trademark goes on |
| **A vulnerability is reported through GitHub's private reporting; conduct, to kevin@openpedd.com** ([`SECURITY.md`](../../SECURITY.md)) | The report stays private and next to the code; conduct does not go through GitHub |
| **The fixed checks of the [code review](../foundations/architecture/code-review.md): Semgrep's free edition, plus GitHub's code scanning, secret scanning and dependency review where the repo is public** | Nothing extra for a client; the public framework gets a second check at no cost. GitHub Code Security costs USD 30 a month per committer on a private repo ([`MKT-44`](../foundations/market/code-checks.md)) |
| **The whole code is reviewed once a month, and before a launch** | The fixed checks run on every change anyway; the monthly reading finds what piles up |
| **A copy of production's database right before each migration** ([`ARCH-08`](../foundations/architecture/release.md#migrations)), its restore rehearsed on a copy once a quarter | It covers the riskiest moment at no fixed cost; point-in-time recovery stays for a client that cannot lose an hour |
| **Dependencies' licenses are checked**: a permissive one passes, any other is decided by a person | The code is the client's; one wrong license can bind it |
| **An urgent fix leaves a short note** in its issue: what happened, why no check caught it, what is added. About the system, never a person | Each failure leaves one more check |

| Option | Discarded, and why |
|---|---|
| Making the repo private until the trademark is filed | The site already links to it, and the free checks of a public repo would be lost |
| GitHub Code Security on every repo | It is paid on private repos, which are the clients' |
| A weekly review of the whole code | More model cost, and reports nobody reads |
