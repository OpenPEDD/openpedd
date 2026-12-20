---
title: Audience
description: BIZ-05 · Who OpenPEDD is for, who uses each part, and how success is measured
owner: Kevin
version: "1.2"
updated: "2026-12-20"
---

# BIZ-05 · Audience

OpenPEDD is for **whoever defines the product** in a team that builds with AI agents, and for the
people and agents who build from that definition.

| Who | Is | Uses OpenPEDD to | Touches |
|---|---|---|---|
| **Product engineer** | Defines and builds; the primary user | Write the spec, run the cycle, decide at the gates | Every stage |
| **Product owner / PM** | Defines, does not build | Write the spec, approve, accept | `specify` · the merge gates · `accept` |
| **Research and design**: user researcher, product designer, content designer | Learn from the people who use the product; turn the spec into screens and words | Study with people, design against the spec, return what it lacked | `map` to `design` |
| **Engineering**: design engineer, design systems, frontend, engineer | Builds | Build the mockup in code, then plan, build and verify against the spec, with agents | `design` to `publish` |
| **Quality**: accessibility specialist, QA engineer | Tries to break it | Audit and test every screen and every role | `design` · `verify` · `accept` |
| **Coding agent** | Builds, under the rules | Read its context pack through the MCP | Every delegated stage |

Each role, the stages it works in and the gate it approves: [`ENT-24`](../domain/team-role.md#the-roles).
One person holds several ([`DEC-44`](../../decisions/DEC-44-team-roles.md)).

## Where it fits best

| Fits | Because |
|---|---|
| Small and mid-size teams building with coding agents | The spec is what keeps several agents and people consistent |
| A product that will live for years | The spec pays off over the product's life, not over one feature |
| A team with users outside: help center, public API | That is where stale derived artifacts hurt |

| Fits less | Because |
|---|---|
| A one-off project or a throwaway prototype | The cycle is too much for something that will be thrown away |

## The first user

**Reclee** is the first product built with OpenPEDD and the test bench of every step
([`open/roadmap`](../../open/roadmap.md)).

## Success

**The projects that finished a whole development with the documentation equal to the code, per month**
([`DEC-62`](../../decisions/DEC-62-project-open-to-others.md)). It measures real use and the central promise, not downloads.
A development counts when it went through the cycle to its merge with every check green.
`pedd` reports nothing, so it is counted from the team's projects and from those who tell us. Who pays, and how much, belongs to OpenPEDD
Cloud and lives in its private spec ([`DEC-11`](../../decisions/DEC-11-visibility.md)).
