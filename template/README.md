# Project template

What an OpenPEDD project starts with: one pnpm and Turborepo monorepo with the spec structure with each folder's guide, `workspace.yaml`
with every default commented, the apps as empty skeletons, the packages with their shared configs, OpenPEDD's block for the agents' instructions, and the checks. `pedd
init` installs it, the copy its CLI carries ([`DEC-42`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-42-pedd-carries-its-template.md)); it can also be copied by hand.

## Start a project

```bash
mkdir <project> && cd <project> && npx @openpedd/cli init     # or, by hand: npx degit openpedd/openpedd/template#@openpedd/cli@<version> <project>
```

```bash
cd <project> && grep -rl '@project/' --include=package.json --include=tsconfig.json --include=eslint.config.js . | xargs sed -i 's#@project/#@<project>/#g' && sed -i 's#"name": "project"#"name": "<project>"#' package.json
pnpm install && pnpm check
```

```bash
npx skills add openpedd/openpedd
```

Then:

1. The first command above renames the packages' scope to your project's: `@<project>/ui`, `@<project>/i18n`. `pnpm check` runs the spec checks and the workspace's.
2. Replace the placeholders in `workspace.yaml` (`<project>`, `<owner>`, `<command>`, `<domain>`, `<environment>`).
3. If the repo already has an `AGENTS.md` or `CLAUDE.md`, keep it and paste in only the block between `<!-- pedd -->` and `<!-- /pedd -->`.
4. Push the first commit as `main` and, from it, the base `dev` (`branches.base`): every work branch is cut from the base, and the branch check fails a PR from any other ([`ARCH-06`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/branches.md#creating-a-branch)). Work done on an agent's own session branch (`claude/…`) goes, before its PR, onto the branch `pedd branch` names.
5. Define the product with `/specify-interview`, in your agent: a conversation that asks only what is missing and ends with a summary to confirm ([the skill](https://github.com/openpedd/openpedd/blob/main/skills/specify-interview/SKILL.md)).

## What is in it

| Path | Is | Comes from |
|---|---|---|
| `spec/` | Foundations marked empty, `modules/`, `decisions/`, `open/`, `changes/` | Each guide names its source in OpenPEDD's spec (`source` in its frontmatter) |
| `apps/` · `packages/` | `app`, `landing`, `docs`, `help`: empty, each deployed on its own once it has code; `ui` and `i18n`, read by the apps from their source; `typescript-config` and `eslint-config`, which every package extends | [`ARCH-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/workspace.md) |
| `pnpm-workspace.yaml` · `turbo.json` · `.nvmrc` | The packages, the catalog with one version per outside dependency, the tasks (`dev`, `build`, `lint`, `check-types`, `test`) and the Node version | [`ARCH-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/workspace.md#tooling) · [`DEC-41`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-41-pnpm-turborepo.md) |
| `workspace.yaml` | Every field of the workspace, at its default | [`ENT-16`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/workspace.md) |
| `AGENTS.md` · `CLAUDE.md` | Where each artifact goes, the rules never negotiated, frontmatter, versions, checks | OpenPEDD's own `AGENTS.md` |
| `scripts/` · `package.json` | `pnpm check`: broken links and token budgets, the same scripts OpenPEDD runs on its own spec; and `check-workspace`, the monorepo's conventions. The root's other scripts run `turbo run <task>` | OpenPEDD's `scripts/`; [`ARCH-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/workspace.md#tooling) |
| `.github/workflows/pedd.yml` | On every pull request: the branch check (a branch cut from the wrong base or misnamed fails, with the `pedd branch` command that fixes it), then `pedd check`. `pedd` runs from OpenPEDD's repository at the tag in `PEDD_VERSION` | [`ARCH-06`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/branches.md#creating-a-branch) · [`ARCH-13`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/review.md#the-judges-in-ci) |
| `.github/workflows/code-checks.yml` | On every pull request: unsafe code (Semgrep), secrets (gitleaks), known vulnerabilities and licenses of the packages it ships, and lint. A license that is not permissive waits for a person, in `review.licenses` of `workspace.yaml`. A running product gets this file only by hand: it assumes pnpm | [`ARCH-32`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/code-review.md#the-fixed-checks) |

What a project starts with, and why the template is one place, is in
[workspace](https://github.com/openpedd/openpedd/blob/main/spec/modules/workspace/baseline.md#the-project-template).
