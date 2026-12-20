---
title: "DEC-64 · The whole code is reviewed by fixed checks and then by AI, and its last report is kept"
description: A process of the framework that finds vulnerabilities and improvements in the code that exists, not only in a change
owner: Kevin
version: "1.0"
updated: "2026-12-20"
---

# DEC-64 · The whole code is reviewed by fixed checks and then by AI, and its last report is kept

**Date:** 2026-12-20 · Amends [`DEC-35`](DEC-35-whole-repo-audit.md): reviewing the whole code is a process of the core; the deep security audits it lists stay as extensions

| Decided | Why |
|---|---|
| **The code review is a process of the framework** ([`ARCH-32`](../foundations/architecture/code-review.md)) | Each change is reviewed, but nobody looks at what was there before it |
| **Fixed checks first, then AI** | A fixed check finds the same thing every time and is cheap; the AI reads what no rule says, and starts from what they found |
| **It looks for vulnerabilities and improvements** | Both are work on the code that exists, read once |
| **Its last report is kept in the spec, and OpenPEDD Cloud shows it** | The client and the team see how the code stands without opening it, and the Cloud still reads no code |
| **It fixes nothing** | Each finding becomes a development, decided by a person |

Which tools make the fixed checks, and how often it runs, is open (`Q-40`).

| Option | Discarded, and why |
|---|---|
| Only AI | Two runs do not find the same, and a known vulnerable dependency needs no model |
| Only fixed checks | They do not see a missing permission, or a design that will not hold |
