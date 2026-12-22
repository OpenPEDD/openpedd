// `pedd affected`: what a development changed in the definition, and what is left to review for it (DEC-75).
import type { Crossing, ElementChange } from '@openpedd/reader';
import { changesBetween, crossings, readSpec } from '@openpedd/reader';
import type { Affected } from '../affected.js';
import { affectedBy } from '../affected.js';
import { UsageError } from '../lib/errors.js';
import { gitOut } from '../lib/git.js';
import type { Workspace } from '../lib/workspace.js';
import { readWorkspace } from '../lib/workspace.js';
import { filesAt } from '../sources.js';
import type { Command, Io } from './command.js';
import { green, options, projectRoot, red, yellow } from './command.js';

/** Where this development crosses each branch of the remote not merged yet. */
function openBranches(root: string, ws: Workspace, a: Affected, against: string): { branch: string; crossings: Crossing[] }[] {
  const head = gitOut(root, ['rev-parse', 'HEAD'])?.trim();
  const refs = (gitOut(root, ['for-each-ref', '--no-merged', against, '--format=%(refname:short) %(objectname)', 'refs/remotes/']) ?? '').split('\n');
  const out: { branch: string; crossings: Crossing[] }[] = [];
  for (const line of refs) {
    const [ref, sha] = line.split(' ');
    // One this branch holds, or that holds this branch, is chained to it: it is no other development.
    if (!sha || sha === head || gitOut(root, ['merge-base', '--is-ancestor', sha, 'HEAD']) !== null) continue;
    if (gitOut(root, ['merge-base', '--is-ancestor', 'HEAD', sha]) !== null) continue;
    const from = gitOut(root, ['merge-base', against, sha])?.trim();
    const was = from ? filesAt(root, from, [ws.spec]) : null,
      is = filesAt(root, sha, [ws.spec]);
    if (!was || !is) continue;
    const theirs = changesBetween(readSpec(was, { root: ws.spec }), readSpec(is, { root: ws.spec }));
    const found = crossings(a.now, a.impact.changed, theirs);
    if (found.length) out.push({ branch: ref.replace(/^[^/]+\//, ''), crossings: found });
  }
  return out;
}

const called = (e: { key: string; name: string }) => (e.key.includes(':') || e.name === e.key ? e.name : `${e.key} · ${e.name}`);
const crossed1 = (c: Crossing) => (c.how === 'same' ? `both change ${c.mine}` : `${c.mine} and ${c.theirs}: one is used by the other`);

function report(a: Affected, { out }: Io): void {
  const { impact } = a;
  if (!impact.changed.length) {
    out(green('✓ Nothing written in the definition changes: a correction, or technical maintenance'));
    return;
  }
  const name = (key: string) => impact.items.find((i) => i.key === key)?.name ?? key;
  out(`${impact.type.name} · enters through ${name(impact.entry!)} · ${impact.stages.join(' → ')}`);
  out('');
  const kinds: Record<ElementChange['kind'], string> = { added: '+', changed: '~', removed: '-' };
  for (const e of impact.changed) out(`  ${kinds[e.kind]} ${name(e.item)}: ${called(e)}`);
  out('');
  if (!impact.toReview.length) out(green('✓ Nothing is left to review'));
  for (const i of impact.items.filter((x) => x.state === 'in the code'))
    out(`${i.name} · nothing of it is written here: look at it where it lives (${i.stage})`);
  for (const i of impact.items.filter((x) => x.state === 'to review')) {
    const mine = impact.toReview.filter((e) => e.item === i.key);
    out(yellow(`${i.name} · ${mine.length} to review (${i.stage})`));
    for (const e of mine) out(`  ${called(e)} · uses ${e.because.join(', ')} · ${e.path}:${e.line}`);
  }
}

function affected(args: string[], io: Io): number {
  const { opts } = options(args, ['against', 'root'], ['branches', 'json']);
  const root = projectRoot(io.cwd, opts);
  const ws = readWorkspace(root);
  const against = opts.against || `origin/${ws.branches.base}`;
  const a = affectedBy(root, ws, against);
  if (!a) throw new UsageError(`${against} is not a commit this branch comes from. --against names another.`);
  const crossed = opts.branches ? openBranches(root, ws, a, against) : [];
  if (opts.json) {
    io.out(JSON.stringify({ against, from: a.from, ...a.impact, behind: a.behind, branches: crossed }, null, 2));
    return a.impact.toReview.length ? 1 : 0;
  }
  report(a, io);
  for (const n of a.impact.notes) io.err(yellow(`! ${n}`));
  for (const c of a.behind) io.err(yellow(`! ${against} moved: ${crossed1(c)}`));
  for (const b of crossed) for (const c of b.crossings) io.err(yellow(`! ${b.branch}: ${crossed1(c)}`));
  if (a.impact.toReview.length) {
    io.err(red('✗ Change each, or say in the definition, under "## No impact", why nothing follows'));
    return 1;
  }
  return 0;
}

export const affectedCommand: Command = {
  name: 'affected',
  usage: `  pedd affected [--against <ref>] [--branches] [--root <dir>] [--json]
      What this branch changed in the definition, the kind of development it reads as, and each element that uses
      what changed and nobody looked at. It fails while one is left: change it, or say why it has no impact in
      the definition's "## No impact" table. --against: the base (default origin/<branches.base>). --branches:
      also where it crosses each branch still open.`,
  run: affected,
};
