# @openpedd/cli

`pedd`, the OpenPEDD command line. It reads every spec through
[`@openpedd/reader`](../reader/README.md) ([DEC-26](../../spec/decisions/DEC-26-reader-package.md)).
TypeScript, compiled by `tsc` to `dist/` with its types ([DEC-40](../../spec/decisions/DEC-40-typescript-on-node.md)); runs on Node 20 or later.

`pedd` has no telemetry: it reports nothing about its use or your project (DEC-62).

## `pedd check`

The spec checks, on the working tree. Fails (exit 1) on any failure; a warning does not fail.

| Check | Fails when |
|---|---|
| `frontmatter` | A frontmatter does not read (the reader's `problems`), or a document under the spec lacks `title`, `description`, `owner`, `version` or `updated`. A change's `definition.md` keeps its own fields ([ARCH-18](../../spec/foundations/architecture/definition.md#the-file)) |
| `links` | A relative link points to a missing file or anchor |
| `size` | A document over its budget ([RULE-04](../../spec/foundations/rules/writing.md#rule-04), `budgets` in `workspace.yaml`) grew against `--against <ref>` (default `HEAD`) |
| `status` | A PRD's `status` is not that of its least advanced requirement, or a status is not one of [ENT-03](../../spec/foundations/domain/requirement.md#lifecycle) ([DEC-28](../../spec/decisions/DEC-28-requirement-status-column.md)) |
| `history` | A line of `history.jsonl` is not JSON or lacks a field |
| `business` | The goal, the roles or the processes contradict each other: two responsible roles, a role nobody declared, a planned version not above the current one. What is missing only warns ([DEC-58](../../spec/decisions/DEC-58-goal-roles-processes.md)) |
| `use-cases` | The list of use cases names a role, a process or a module that does not exist, or repeats an ID. One with no flow in its PRD, a flow the list does not name, one step alone or over 12 warns; a project with no list is asked for nothing ([DEC-59](../../spec/decisions/DEC-59-use-cases.md)) |
| `loose` | A loose item ([RULE-27](../../spec/foundations/rules/writing.md#rule-27), [the list](../../spec/modules/views/prd.md#loose-items)) the change adds (it is not among the loose items of `--against`) or touches (its file changed since). The rest is listed as pressure. One on another change branch is that change's. Without git, every one fails |
| `team` | `workspace.yaml` `team`: a person with no role, a role [ENT-24](../../spec/foundations/domain/team-role.md) does not list, or an email two people share |

```bash
pedd check [--only frontmatter,links,size,status,history,loose,team] [--against origin/dev] [--root <dir>] [--json]
```

`--json` prints every check with its failures and warnings, for a script or the Cloud.

## `pedd view`

Every view of the spec as a map ([views](../../spec/modules/views/prd.md)), made by the reader's
`viewData` and `renderViews` ([ARCH-22](../../spec/foundations/architecture/views.md)). Writes
`.pedd/view/views.json` and `.pedd/view/index.html`, one page with no network, and opens it on the first
view with loose items, or on `context`.

```bash
pedd view                                   # every view
pedd view <kind> [<id>] [--depth <n>]       # opens on one view, scoped: pedd view prd modules/billing/prd.md
pedd view <kind> [<id>] --format mermaid    # prints it as Markdown with a mermaid block, writes nothing
pedd view --watch [--port <n>]              # serves it on localhost, rebuilt on each save of the spec; the page reloads
pedd view --no-open · --root <dir>
```

Beyond the spec it hands the reader what the working tree has: `workspace.yaml` (its `components` and
the files `views.security` and `views.data-model` name), `.pedd/stack.json`, each component's `package.json`,
`.pedd/code-index/`, `.pedd/spec-graph.json`, `.pedd/trace/*.jsonl`, and the `changes/` of every remote
branch that differ from the working tree's. What is missing leaves its view empty.

## `pedd branch`

The one way a work branch is created ([ARCH-06](../../spec/foundations/architecture/branches.md#creating-a-branch),
[ARCH-21](../../spec/foundations/architecture/requests.md)). Each branch is cut from what the remote
has, named by `branches` in `workspace.yaml`, pushed, tracked locally and printed. It never touches the
working tree.

| Command | Cuts | From |
|---|---|---|
| `pedd branch change <slug> [--track full\|fix\|chore] [--urgent] [--on <change>]`, or `request` | `feat/<slug>` (the track's prefix), numbered `DEV-nnn` past every ID on the base, its history and every branch, holding only `changes/<DEV>/definition.md` as `draft`. A clash takes the next number, up to three times. The change's one branch: its stages and tasks commit on it ([DEC-48](../../spec/decisions/DEC-48-lean-cycle.md)) | The base; `--urgent`, a fix from production; `--on`, the branch of a change not yet merged, its PR to target that branch ([DEC-55](../../spec/decisions/DEC-55-chains-merges-commits-base.md)) |
| `pedd branch edit <change>` | `edit/<DEV>-<n>`, numbered per change; only for an `agreed` definition | The change branch |
| `pedd branch rename <change> --track <track> [--key <key>]` | The rename at approval: `feat/automations` → `feat/rec-412-automations`; refused once an edit branch or a chained change was cut from it | — |
| `pedd branch check [--head <b>] [--target <b>] [--sha <commit>]` | Nothing: the CI branch check. A change goes into the base, a fix also into production when cut from it, a chained change into the branch it was cut from; an edit into its change. Fails when the head is not named as a work branch, targets the wrong branch, holds two new changes, or shares commits with another work branch that the target lacks, unless one is chained on the other; prints the command that fixes it, a retarget when it is chained | — |

`<change>` is `DEV-nnn` (found by its folder `changes/<DEV>/` on the remote) or the change branch's
name. `--no-push` builds without pushing; `--remote <name>` picks the remote (default `origin`).
`pedd branch <issue>`, read from the tracker, waits for the tracker adapter
([ARCH-15](../../spec/foundations/architecture/tracker.md)).

## `pedd init`

```bash
pedd init                     # asks what the code does not say, with a proposal for each
pedd init --yes --dry-run     # every file it would write, and the difference; writes nothing
pedd init --yes --json        # the detected values, the report as JSON
```

| The folder | Gets |
|---|---|
| Empty | The whole template, its package scope made the project's |
| A running product | The spec's part: `spec/`, `workspace.yaml`, OpenPEDD's block in `AGENTS.md` or `CLAUDE.md`, the check scripts. Its own files and docs are kept |
| Already on OpenPEDD | Nothing; `doctor` and `update` are reported as not run |

It writes only what is missing. The one file it may change is the agents' instructions, inside the
`<!-- pedd -->` markers, after a backup in `.pedd/backups/<date>/`; a second run changes nothing.
With uncommitted changes it asks, and with `--yes` stops unless `--allow-dirty`.
It recommends the team roles the product needs, from what the folder has, and asks who holds each,
starting from who committed; `--yes` names nobody ([the team](../../spec/modules/workspace/team.md)).
`.pedd/manifest.json` records the template's version and every file written, with its hash. The
template is the copy this package carries ([DEC-42](../../spec/decisions/DEC-42-pedd-carries-its-template.md));
what each folder gets is in [pedd init](../../spec/modules/workspace/init.md).

## `pedd install`

```bash
pedd install                                  # copies the skills and agents into .claude/
pedd install --link --from ../openpedd        # links them to a checkout, to try work not merged yet
```

Every skill of `skills/` goes to `.claude/skills/<name>`, without its tests, and every agent of
`agents/` to `.claude/agents/`, where the judge's links to the design skill resolve. A folder of the
same name that is not OpenPEDD's is kept, unless `--force`. A linked skill follows the checkout's
branch: switching it changes what the project reads. The permission rules, the read hook and the MCP
of [workspace](../../spec/modules/workspace/prd.md) are not installed yet, and the command says so.

## `pedd size`

The use case points of a product, from its spec alone ([size](../../spec/foundations/architecture/items/use-cases.md#size)).

| Command | Gives |
|---|---|
| `pedd size [--json]` | Each use case with its steps, other paths, sequence, size and points, and the total; `expected` while its PRD is not written |
| `pedd size --against <ref> [--json]` | Only what differs from that commit: the points of a change |

## `pedd step`, `pedd time` and the human clock

The step clock and human time ([ENT-23](../../spec/foundations/domain/trace-event.md#human-time),
[DEC-43](../../spec/decisions/DEC-43-human-time.md)), all in `.pedd/trace/events.jsonl`:

| Command | Writes |
|---|---|
| `pedd step start <stage> [--change DEV-nnn] [--prd <path>] [--flow F<n>] [--piece a,b]` | A `step` event `started`, with the tool's time and git `user.email`; prints the step's ID. Its piece kinds: `--piece`, else the flow's `Piece:` line, else every one the PRD names |
| `pedd step deliver\|pass\|reject [<step>]` | `delivered`, `passed` or `rejected`; without `<step>`, the person's open step |
| `pedd time [--change DEV-nnn \| --prd <path>] [--since d] [--until d] [--json]` | Nothing: hours of people by stage, person, role, piece kind, kind × stage and credit (`workspace.yaml` `pieces`) |

`pedd init` installs the human clock: [`hooks/human.mjs`](hooks/human.mjs) copied to `.pedd/hooks/`, its
`UserPromptSubmit` entry in `.claude/settings.json` beside the hooks there, and the union merge for the
events in `.gitattributes`. The hook appends one `human` event per message the person types: time, person, session, open step.
It drops the prompt unread, prints nothing and always exits 0.

## Not built yet

Every other command in [the CLI](../../spec/capabilities.md#cli) answers that it is not built, and
why, with exit code 3.

## Build and tests

`pnpm install` builds `dist/`; after a change to `src/`, `pnpm build`. The tests are TypeScript, run
by Node against `dist/` (Node 22.18 or later).

```bash
pnpm build
pnpm test
```

The branch tests run real git against a throwaway remote.
