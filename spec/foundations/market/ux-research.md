---
title: How product teams research with people
description: MKT-25 · Which research method answers which question, sample sizes and their limits, usability metrics with their norms, research repositories, consent, AI in research, and the tools. Surveyed 2026-11-30
owner: Kevin
version: "1.0"
updated: "2026-11-30"
---

# MKT-25 · How product teams research with people

Surveyed on 2026-11-30. **Not opened** (marked *unverified* where used): Faulkner 2003's abstract,
Spool and Schroeder 2001, Sharon's and Pidcock's own posts, Optimal Workshop's help pages, the ICO
pages, and GOV.UK's live phase. IDEO and Notion setups were not surveyed.

## Which method answers which question

NN/g sorts methods on three axes: what people **say** or **do**; **qualitative** (why, and how to fix)
or **quantitative** (how many, how much); and the context of use. It recommends combining them.

| Phase (NN/g; GOV.UK) | Question | Methods |
|---|---|---|
| Strategize · discovery | Who are they, what are they trying to do, how today, where it hurts | Field studies, interviews and visits, diary studies, analytics, support logs, past research |
| Design · alpha | Does the structure and the flow work | Card sorting, tree testing, first-click, usability tests of concepts and prototypes, moderated or not |
| Launch and assess · beta, live | How well, how many, and did it improve | Benchmarks, unmoderated tests, A/B tests, analytics, surveys, support tickets |

GOV.UK requires people with visual, hearing, motor and cognitive impairments from alpha, each with
their own assistive technology, and people with low digital confidence in beta.

## Sample sizes

| Study | Size | Limit | Source |
|---|---|---|---|
| Finding problems (qualitative) | 5 users find about 85 % of the problems that hit 31 % of users; three rounds of five beat one of fifteen; 3–4 per user group | A problem hitting 10 % needs 18 users for 85 % odds of being seen, one hitting 1 % needs 189; single runs of five found from about 55 % to nearly 100 % (*unverified*, Faulkner) | NN/g 2000; MeasuringU |
| Measuring (time, completion) | 40 users for ±15 % at 95 % confidence; 20–25 on a tight budget (about ±20 %) | 10 users gives about ±30 % | NN/g 2021; MeasuringU |
| Card sorting | 15 users (0.90 correlation with the full result); 30–50 to quantify; 30–50 cards | Open sorts show how people group; closed ones validate, where a tree test does better; hybrid biases | NN/g 2004, 2024 |
| Tree testing | 50+ per tree when comparing trees | Median success 62 % across 98 studies; under 40 % poor, over 90 % excellent; critical tasks above 90 % | NN/g 2024 |
| First click | — | 87 % of those who click right first finish the task, 46 % of those who do not | MeasuringU 2011 |

## Usability metrics

| Metric | Read it as | Source |
|---|---|---|
| Task success | A binary rate with its confidence interval; levels of partial success reported each with its own interval, never averaged | NN/g |
| Time on task | Distorted by thinking aloud; about ±20 % at 20 users | NN/g; MeasuringU |
| SEQ | "Overall, how difficult or easy was the task to complete?", 1 to 7, ends labelled; average 5.3–5.6; 14 % of failed tasks were rated "extremely easy" | MeasuringU |
| SUS | Ten items; mean 68 (a C), above 80.3 an A, below 51 an F; not a percentage; report the interval | MeasuringU |
| UMUX-Lite | Two items; correlates with SUS at r = .83 | MeasuringU |
| NPS | Loyalty, not usability; noise at small samples; does not move with one change of interface | NN/g 2024 |

## Repositories and atomic research

Tomer Sharon's nugget is a tagged observation with its evidence; Daniel Pidcock's chain is
experiment → fact → insight → recommendation. Both make findings reusable; criticised for losing the
study's context, tagging overhead and a poor fit with quantitative data: nuggets supplement reports.
Tools: **Dovetail** (no free tier; from $4,800 a year for 5 users; pushes to Jira and Linear),
**Condens** (no free tier; from €15 a month; EU hosting; MCP on Enterprise). EnjoyHQ was absorbed by
UserZoom (*unverified* status).

## Consent and privacy

GOV.UK: say who runs the study, why, what is collected, for how long, whether it is recorded and who
controls the data; keep the evidence of consent with the data; withdrawal means stop and delete;
treat all research data as personal; name files by date, round and participant so one person's data
can be deleted; keep it 2–3 years or less; anonymize every extract shared. UXPA's code: informed
consent for all data, identification only with permission, no coercive incentives.

## AI in research

| Use | Finding | Source |
|---|---|---|
| Synthetic users | "Supplement, don't substitute": for desk research, hypotheses and piloting a guide; sycophantic and shallow; **mode collapse** in 2026: about 12 answer labels against 50+ from 604 people, subgroups flattened | NN/g 2024, 2026 |
| AI interviewers | 3 of 10 professionals found the conversation natural; sessions skipped the consent preamble; could not follow unexpected leads; fit for structured feedback and screening, not discovery | NN/g 2026 |
| AI analysis of sessions | Transcripts miss unspoken behavior; output can be plausible and wrong; every finding verified | NN/g 2023 |
| Vendors (Maze's AI moderator, Outset, Listen Labs) | Claim scale, any language and traceable quotes; state no limits | Their pages |

## Tools for unmoderated tests

| Tool | Free tier | Gives |
|---|---|---|
| **Maze** | 1 study a month, 5 seats | Prototype tests, surveys; a paid panel; AI moderator on Enterprise |
| **Lyssna** | Unlimited quick studies, 15 self-recruited responses | Card sort, tree test, first click, five-second, preference, prototype, live site |
| **UserTesting** | One free test | Prices not published |
| **Lookback** | 60-day trial | Moderated and unmoderated sessions, from $299 a year for 10 |
