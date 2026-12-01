---
title: "CHG-054 · pedd init, its first slice: summary for Kevin"
description: One page — one command that takes an empty folder, a running product or a project already on OpenPEDD to a spec ready for specify or map
owner: Kevin
version: "1.0"
updated: "2026-12-01"
---

# CHG-054 · `pedd init`, its first slice

Stage: `specify`, then built. Stacked on CHG-052 (the CLI in TypeScript). Asked: `pedd init`, as the
workspace PRD specifies it, built through the framework's own cycle.

| What | Where |
|---|---|
| What `init` installs in each folder: an empty one gets the whole template; a running product only the spec's part, its own files and docs kept; one already on OpenPEDD nothing. Its requirements, `FR-WSP-01` to `FR-WSP-13` and `NFR-WSP-01`, with their criteria | [`pedd init`](../../modules/workspace/init.md) |
| `paths.spec` is a field of `workspace.yaml`: where `pedd` and the Cloud read the spec | [`ENT-16`](../../foundations/domain/workspace.md) |
| `pedd` carries the template in its package, at its own version; the manifest records that version and each file's hash | [`DEC-42`](../../decisions/DEC-42-pedd-carries-its-template.md) · [`MKT-27`](../../foundations/market/template-delivery.md) · [baseline](../../modules/workspace/baseline.md#the-project-template) |
| Whether `init` commits and creates the base branch, left open | [`Q-24`](../../open/questions.md) |

Built with it: `pedd init` with `--yes`, `--json`, `--dry-run`, `--allow-dirty`, `--project`,
`--language` and `--locales`; the template packed into `@openpedd/cli` 0.16.0. The next slices are
listed in [the next slices](../../modules/workspace/init.md#next-slices).
