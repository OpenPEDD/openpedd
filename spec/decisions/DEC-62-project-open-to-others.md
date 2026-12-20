---
title: "DEC-62 · Anyone may contribute, only the maintainers merge, the CLI sends nothing, and success is whole developments finished"
description: How others take part in OpenPEDD, what it never collects, the number it is measured by, and what waits
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-62 · Anyone may contribute, only the maintainers merge, the CLI sends nothing, and success is whole developments finished

**Closes:** `Q-16`, `Q-17`, `Q-18`, `Q-19`, `Q-21` · **Date:** 2026-12-20

| Decided | Why |
|---|---|
| **A contribution guide and a code of conduct, and no contract to sign**: [`CONTRIBUTING.md`](../../CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md) | A contract to sign turns away whoever comes to fix one line; the licenses already say what is given ([`DEC-02`](DEC-02-licenses.md)) |
| **Only Kevin and Nacho merge** | Two people answer for what the framework says |
| **The CLI has no telemetry**: `pedd` reports nothing about its use or the project, to anyone. What it measures stays in the project's `.pedd/trace/` ([`ENT-23`](../foundations/domain/trace-event.md)) | It runs inside other people's code |
| **The main metric: projects that finished a whole development with the documentation equal to the code, per month** ([`BIZ-05`](../foundations/business/audience.md#success)) | It measures real use and the central promise, not downloads |
| **With no telemetry, it is counted from what is known**: the projects of the team and those that tell us | The number is small and true |
| **The visual identity is made after the whole journey is validated, before publishing** | A brand made before the product is known is made twice |
| **Jira, and any tracker besides Linear, waits for a paying client who asks** ([`ARCH-15`](../foundations/architecture/tracker.md)) | Each tracker is an adapter to keep working |

| Option | Discarded, and why |
|---|---|
| Telemetry that each person turns on | Few turn it on, and the number misleads |
| Downloads or stars as the metric | They say someone looked, not that it worked |
