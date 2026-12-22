// `pedd branch`: a change's branch cut, renamed at approval, or checked in CI (ARCH-06).
import { checkBranch } from '../branch/check.js';
import type { Cut } from '../branch/cut.js';
import { BranchError, cutChange, cutEdit, renameChange } from '../branch/cut.js';
import { Git } from '../lib/git.js';
import { readWorkspace } from '../lib/workspace.js';
import type { Command, Io } from './command.js';
import { green, options, red, yellow } from './command.js';

function branch(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['track', 'on', 'key', 'head', 'target', 'sha', 'remote'], ['no-push', 'urgent']);
  const [sub, ...params] = rest;
  const git = new Git(cwd, opts.remote || 'origin');
  const root = git.run(['rev-parse', '--show-toplevel'])!;
  const ws = readWorkspace(root);
  const push = !opts['no-push'];
  const report = (r: Cut) => {
    out(r.branch);
    out(`  from ${r.from}${r.id ? ` · ${r.id}` : ''}${r.pushed === false ? ' · not pushed (--no-push)' : ` · pushed to ${git.remote}`}`);
    if (r.clashed?.length) out(`  numbering clashed with ${r.clashed.join(', ')} on another branch; took the next`);
    if (r.on) out(`  chained: its PR targets ${r.from} and says "Chain: ${r.on} → ${r.id}", merged after ${r.on}`);
    return 0;
  };
  switch (sub) {
    case 'change':
    case 'request':
      return report(cutChange(git, ws, { slug: params.join(' '), track: opts.track, urgent: Boolean(opts.urgent), on: opts.on, push }));
    case 'design':
    case 'architecture':
    case 'impl':
    case 'implementation':
      throw new BranchError(`a change has one branch (DEC-48): ${sub} commits on the change branch itself, through its one PR`);
    case 'task':
      throw new BranchError('a task has no branch of its own: it is one commit on the change branch (ARCH-06)');
    case 'edit':
      return report(cutEdit(git, ws, { change: need(params[0], 'pedd branch edit <change>'), push }));
    case 'rename': {
      const r = renameChange(git, ws, {
        change: need(params[0], 'pedd branch rename <change> --track <track>'),
        track: opts.track ?? '',
        key: opts.key,
        push,
      });
      if (!r.renamed) {
        out(`${r.branch}: already named so`);
        return 0;
      }
      out(r.branch);
      out(`  renamed from ${r.from}${r.pushed === false ? ' · not pushed (--no-push)' : ` · ${r.from} deleted on ${git.remote}`}`);
      return 0;
    }
    case 'check': {
      git.run(['fetch', '--prune', git.remote], { allowFail: true });
      const head = opts.head || process.env.GITHUB_HEAD_REF || git.currentBranch();
      const target = opts.target || process.env.GITHUB_BASE_REF || ws.branches.base;
      const r = checkBranch(git, ws, { head, target, commit: opts.sha || 'HEAD' });
      for (const w of r.warnings) out(yellow(`! ${w}`));
      if (r.ok) {
        out(
          green(
            `✓ ${head} → ${target}: ${r.kind === 'promotion' ? 'a promotion to the next environment' : r.kind === 'release' ? 'a release' : `a ${r.kind} branch, cut from the right branch`}`,
          ),
        );
        return 0;
      }
      for (const p of r.problems) out(red(`✗ ${p}`));
      if (r.fix) out(`  fix: ${r.fix}`);
      return 1;
    }
    case undefined:
      throw new BranchError('pedd branch change|edit|rename|check … (pedd help)');
    default:
      throw new BranchError(
        `pedd branch ${sub}: cutting a branch from a tracker issue needs the tracker adapter (ARCH-15), not built yet. Name the kind: pedd branch change|edit …`,
      );
  }
}

function need(v: string | undefined, usage: string): string {
  if (!v) throw new BranchError(`usage: ${usage}`);
  return v;
}

export const branchCommand: Command = {
  name: 'branch',
  usage: `  pedd branch change <slug> [--track full|fix|chore] [--urgent] [--on <change>]    (also: pedd branch request <slug>)
      A change's one branch, from the base, numbered DEV-nnn, holding only its changes/<DEV>/definition.md,
      pushed. Its stages and its tasks commit on it: a task is a commit, never a branch or a PR.
      --urgent: a fix from production, merged there and back into the base (ARCH-08).
      --on <change>: chained on a change not yet merged, from its branch; the PR targets that branch,
      names the chain, and is retargeted to the base when that one merges (DEC-55).
  pedd branch edit <change>            edit/{change}-{n}, from the change branch of an agreed request
  pedd branch rename <change> --track <track> [--key <issue key>]
      The rename at approval: feat/automations → feat/rec-412-automations.
  pedd branch check [--head <branch>] [--target <branch>] [--sha <commit>]
      The CI branch check: the head's name, its target and where it was cut from. The base into the next
      environment's branch is a promotion, and passes; so does release/<name> into production and
      into the base, and a fix into it (ARCH-08).

      <change> is DEV-nnn or the change branch's name. --no-push builds the branch without pushing.
      --remote <name> (default origin).`,
  run: branch,
};
