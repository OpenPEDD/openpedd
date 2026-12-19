---
title: Measuring effort
description: MKT-29 · How tools count the hours a person worked, and how the industry sizes software by its functional pieces and its use cases. Surveyed 2026-11-26 and 2026-12-19
owner: Kevin
version: "1.2"
updated: "2026-12-19"
---

# MKT-29 · Measuring effort

Surveyed on 2026-11-26, from what each tool's documentation says. The pages were not fetched in this
survey; each row names the page to read again ([`RULE-22`](../rules/cycle.md#rule-22)).

## Counting hours

| Tool | Signal | Rule | Keeps the content | Source |
|---|---|---|---|---|
| **WakaTime** | A heartbeat from the editor on each edit or save | Heartbeats less than the *keystroke timeout* apart (15 minutes by default) are one span | File and project names, never the code | WakaTime docs, *FAQ: How are coding stats calculated?* |
| **git-hours** | Each commit's time | Commits under 2 hours apart are one span; 2 hours added before the first | No | `kimmobrunfeldt/git-hours`, README |
| **Toggl, Clockify** | A timer the person starts and stops | What the timer says | A description the person writes | Toggl Track and Clockify help |
| **Claude Code** | Hooks: `UserPromptSubmit` receives the session, the folder and the prompt; OpenTelemetry's `user_prompt` event | — | The hook gets the prompt and decides; telemetry redacts it unless `OTEL_LOG_USER_PROMPTS` is set | Claude Code docs, *Hooks reference* and *Monitoring* |
| **The studio's script** (`medir-tiempo-humano.cjs`) | The person's messages in Claude Code's transcripts | Under 15 minutes apart, one span; 2 minutes for the last | No: time, folder and session only | OpenPEDD Studio, 2026-11 |

## Sizing by pieces

| Method | Counts | Turns size into effort by | Source |
|---|---|---|---|
| **IFPUG function points** | Inputs, outputs, inquiries, internal and external files, each low, average or high | Hours per point, from the team's own history | IFPUG, *Function Point Counting Practices Manual* |
| **COSMIC** | Data movements: entry, exit, read, write | The same, per COSMIC function point | ISO/IEC 19761 |
| **Story points** | A team's relative guess per story | Velocity per sprint | Scrum and XP practice |

## Sizing by use cases [#use-case-points]

Surveyed on 2026-12-19; every source was read, unless the row says otherwise.

| Question | Answer | Source |
|---|---|---|
| What it is | Use case points, by Gustav Karner, 1993. Each use case is simple, average or complex, and weighs 5, 10 or 15 | [Wikipedia](https://en.wikipedia.org/wiki/Use_case_points) |
| What decides the size | Its **transactions**: an event between an actor and the system, done entirely or not at all. Up to 3, 4 to 7, more than 7; those of the alternative flows count | Anda et al., [*Experiences from Industry*](https://web-backend.simula.no/sites/default/files/publications/SE.5.Anda.2001.a.pdf), 2001 |
| How they are counted in practice | One step, one transaction. Cohn counts the steps of the extensions too, though Karner left them out | [Cohn, *Methods & Tools*](https://www.methodsandtools.com/archive/archive.php?id=25) |
| What is added | Actors, 1 to 3 each; then 13 technical and 8 environment factors that multiply the total | Same |
| Points into hours | Karner, 20 hours a point; field reports, 15 to 30; better, the team's own history | [Cohn, part 3](https://www.methodsandtools.com/archive/archive.php?id=25p3) |
| How close it gets | One project: 21% off, where 11 groups of experts averaged 37%. Three industrial projects: up to 30% under | Anda, [*Comparing Effort Estimates*](https://www.inf.ufpr.br/andrey/ci162/docs/Anda-Comparing_Effort_Estimates_Based_on_UCP.pdf); Anda et al., 2001 |
| **Where it fails** | **For one use case alone**: in one project, its transactions did not predict its hours. The sum of many does better than each | Anda et al., 2001 |
| What can be dropped | The actors. Counting transactions alone is an early alternative; 14 projects | Ochodek, Nawrocki and Kwarciak, 2011, [its abstract](https://www.bohrium.com/paper-details/simplifying-effort-estimation-based-on-use-case-points/811708981058732039-2498) as indexed, not the paper |
| What distorts it | Use cases written at different levels of detail. The right one is a goal a person reaches in one session | Cohn, part 1, after Cockburn |
| What it does not size | Setting up environments and training: estimated apart | Anda et al., 2001 |

OpenPEDD keeps the count and the steps of the extensions, drops the actors and the factors, and adds one point for a
sequence ([`DEC-59`](../../decisions/DEC-59-use-cases.md)).

## What they agree on

| Pattern | Seen in |
|---|---|
| A span closes after a quiet gap, and the last signal gets a fixed tail | WakaTime, git-hours, the studio's script |
| What the person wrote is not kept to measure time | WakaTime, Claude Code telemetry, the studio's script |
| A size is turned into hours only from the team's own measured history | IFPUG, COSMIC, story points |
