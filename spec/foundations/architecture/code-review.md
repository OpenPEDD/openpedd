---
title: Code review
description: ARCH-32 · How the whole code of a product is reviewed, by fixed checks and then by AI, and the report it leaves
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# ARCH-32 · Code review

**A change is reviewed when it is made ([`ARCH-13`](review.md)); the code review looks at all the code that
exists**, for vulnerabilities and improvements ([`DEC-64`](../../decisions/DEC-64-code-review.md)). It is
specified, and only its fixed checks are built. **It runs once a month, and before a launch** ([`DEC-65`](../../decisions/DEC-65-public-repo-and-code-checks.md)).

## The fixed checks [#the-fixed-checks]

| Check | Tool | Where |
|---|---|---|
| Code that is unsafe | Semgrep, its free edition | Every repo |
| Secrets, in the code and its history | gitleaks; GitHub secret scanning too where the repo is public | Every repo |
| Dependencies with a known vulnerability | The package manager's audit; GitHub dependency review too where the repo is public | Every repo |
| Dependencies' licenses | A list of each one's license: a permissive one passes (MIT, Apache-2.0, BSD, ISC); any other is asked of a person, whose answer is kept in `review.licenses` of `workspace.yaml` | Every repo |
| The project's own lint | Its own | Every repo |

They also run on every PR, over what it adds: a `critical` or `high` finding fails it, a lower one goes to the judge. The
audit and the licenses look at what the product ships, and Dependabot follows the tooling. The template
brings them in `.github/workflows/code-checks.yml`; a running product adds that file by hand. GitHub's code scanning
is free on a public repo and paid on a private one, so a client pays nothing extra ([`MKT-44`](../market/code-checks.md)).

## The process

| # | Step | Does | Who |
|---|---|---|---|
| 1 | **Fixed checks** | Static analysis, secrets in the code and its history, vulnerable dependencies, and the project's own lint | The pipeline |
| 2 | **Reading by area** | One session per component of `workspace.yaml`, reading only, with the fixed checks' results. Security, data and performance by their [lenses](review-lenses.md#the-default-items); improvements: what is duplicated, dead, or harder than it needs to be | Judges |
| 3 | **Refuting** | Each `high` finding goes to the refuter, as in a change | A judge |
| 4 | **The report** | Written from what survived, replacing the one before | The tool |
| 5 | **The decision** | A person reads it and says what is done with each finding | A person |

A security finding names what [`ARCH-14`](review-lenses.md#security-findings) asks, and an improvement names
what it costs today: the bug it caused, the copies to change at once, the time it takes. With neither, it is left out.

## The report [#the-report]

`reports/code-review.md` in the spec, only the last one: git keeps the others.

| Part | Holds |
|---|---|
| Head | The date, the commit reviewed, the tools and models with their versions, and what was not reviewed |
| Summary | How many findings by kind (`vulnerability` · `improvement`) and severity, and how many fewer or more than last time |
| Findings | Kind · severity · component · what it is, in plain words · where it came from (`check` or `ai`) · state (`open` · `in DEV-nnn` · `dismissed`, with its reason) |

**In a public repository the report holds only the summary**, and a vulnerability's detail goes in a private
security advisory until it is fixed: the report would be a guide to attack the product.

A finding dismissed stays dismissed, with its reason, until its code changes. OpenPEDD Cloud shows the last
report to whoever may see it, and reads no code to do it.

## What becomes of a finding

| Finding | Becomes |
|---|---|
| A vulnerability, `critical` or `high` | A `fix` development, at once |
| Any other a person accepts | A development, in the order the team gives it |
| What the code does not say, such as a provider's setting | A `Q` with the fact missing |
| The same one in two reviews | A rule: a lint, or a lens item ([how the rules grow](review.md#how-the-rules-grow)) |
