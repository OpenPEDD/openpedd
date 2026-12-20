---
title: Code checks and safeguards
description: MKT-44 · What the fixed checks of a code review cost and allow, how a vulnerability is reported, and how a database is copied before a migration. Surveyed 2026-12-20
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# MKT-44 · Code checks and safeguards

Surveyed on 2026-12-20, from search results of each vendor's own pages. Prices change: check them before a budget.

| Topic | Found | Source |
|---|---|---|
| GitHub code scanning, secret scanning, dependency review | Free on public repos. On private ones: Code Security USD 30 and Secret Protection USD 19 a month per active committer, sold to Team plans too | [GitHub changelog](https://github.blog/changelog/2025-03-04-introducing-github-secret-protection-and-github-code-security/) · [licenses](https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security) |
| Semgrep | The engine is LGPL-2.1 and may be used at work on private code; its rules may not be shipped inside a product. The platform is free up to 10 contributors on private repos | [Semgrep FAQ](https://semgrep.dev/docs/faq/overview) |
| Reporting a vulnerability | GitHub's private vulnerability reporting is free on public repos: a *Report a vulnerability* button, read only by maintainers | [GitHub docs](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configuring-private-vulnerability-reporting-for-a-repository) |
| Copying a database before a migration | Supabase recommends `supabase db dump` or `pg_dump` for copies of one's own; point-in-time recovery is an add-on from about USD 100 a month for 7 days | [Supabase backups](https://supabase.com/docs/guides/platform/backups) |

**Not read in full:** GitHub's pricing page and Semgrep's, whose figures differ between sources (USD 35 or 40 per contributor).
