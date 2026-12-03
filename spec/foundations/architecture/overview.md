---
title: Overview
description: ARCH-01 · The pieces of OpenPEDD and OpenPEDD Cloud, and how they connect
owner: Kevin
version: "1.4"
updated: "2026-12-03"
---

# ARCH-01 · Overview

```
                  ┌──────────────────────── OpenPEDD Cloud (paid) ────────────────────────┐
                  │ Sync engine · Stages dashboard · Two-way tracker · Auto-PRs            │
                  │ Hosted MCP · Multi-repo · SSO                                          │
                  └──────▲──────────────▲──────────────▲──────────────▲──────────────▲─────┘
                         │ webhooks     │ API          │ API          │ GitHub App   │
                    spec repo       tracker       design tool     code repos    help/docs
                         │
 ┌──────────────────────────────────── OpenPEDD (open source) ──────────────────────────────────┐
 │ 1. Format      foundations/ · modules/ · decisions/ · open/ · changes/                     │
 │ 2. CLI         init · install · update · doctor · check · view · status · branch · step …  │
 │ 3. Stages      skills and judges per agent: /specify /design /build /verify                 │
 │ 4. MCP         search_spec · get_doc · resolve_id · list_ids · get_context_for             │
 │ 5. Reader      @openpedd/reader: parses a spec, renders the map; shared with the Cloud     │
 │ 6. CI action   pedd check + pedd status + the judges on every PR (ARCH-13)                 │
 │ 7. Adapters    public API for trackers, design tools, docs generators, analytics           │
 └──────────────────────────────────────────────────────────────────────────────────────────────┘
```

| Piece | Does | Detail |
|---|---|---|
| Format | The folders, frontmatter, IDs and blocks of a spec | [`ENT-01`](../domain/spec.md) |
| CLI `pedd` | Everything that runs when asked | [`modules/workspace`](../../modules/workspace/prd.md) and each stage |
| Stages | Skills, agents and tools per stage, generated for each supported agent | [`ARCH-04`](agents.md) |
| MCP | How agents read the spec | [`ARCH-04`](agents.md#mcp-tools) |
| Reader | The package that parses a spec and renders the map people read it in, shared by the CLI and the Cloud | [`ARCH-20`](reader.md) |
| Adapters | Connectors to external systems: Linear first | — |

The code is TypeScript on Node, compiled by `tsc` and published to npm, in a pnpm workspace
([`DEC-40`](../../decisions/DEC-40-typescript-on-node.md)): the reader, the CLI and the MCP in one language, the MCP SDK's.
