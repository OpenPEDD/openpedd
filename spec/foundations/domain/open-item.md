---
title: Open Item
description: ENT-19 · What does not govern yet
owner: Kevin
version: "1.1"
updated: "2026-12-20"
---

# ENT-19 · Open Item

An open item is something that **does not govern yet**. It lives in `open/` and never in the body of
the spec: if it did, an agent would read it as a rule.

| Kind | Where | Is |
|---|---|---|
| Question | `open/questions.md`, `Q-nn` | Something to decide. Closes only with a `DEC` ([`RULE-08`](../rules/writing.md#rule-08)) |
| Idea | `open/ideas.md` | Something someone would like, of the team or the client, without a decision: what, who said it and when. No ID, no size and no promise; it becomes a request only when they ask for it ([`DEC-61`](../../decisions/DEC-61-requests-ideas-interview.md)) |
| Roadmap | `open/roadmap.md` | What comes next, in order |

A question may be blocking: then the stage that needs it does not pass its judge until it closes.
