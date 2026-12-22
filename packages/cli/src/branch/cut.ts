// pedd branch: the one way a work branch is created (ARCH-06, creating a branch; ARCH-21).
//
// Every branch is cut from what the remote has, named by `branches` in workspace.yaml, pushed, and
// printed. Where it is cut from follows from its kind, never from a choice:
//
//   change · request   the base, numbered DEV-nnn, holding changes/<DEV>/definition.md; an urgent fix
//                      (--urgent) from production; a chained change (--on) from the change branch below,
//                      while that one is not merged (DEC-55)
//   edit               the change branch of an agreed request
//
// A change has one branch (DEC-48): its stages and its tasks commit on it.
import { isChangeId, nextChangeId, readDefinition, writeDefinition } from '@openpedd/reader';
import { PeddError } from '../lib/errors.js';
import type { Git } from '../lib/git.js';
import type { Workspace } from '../lib/workspace.js';
import { formatName, parseName, RETIRED_TRACKS, slugify, TRACK_PREFIX } from './names.js';

/** A change branch found: its change ID (null when it holds none or several), its name, its kind and placeholders. */
export interface ChangeRef {
  id: string | null;
  branch: string;
  kind: string;
  slug: string;
  [placeholder: string]: string | null;
}

/** What cutting a branch gives. */
export interface Cut {
  branch: string;
  id: string | null;
  from: string;
  commit?: string;
  pushed?: boolean;
  clashed?: string[];
  renamed?: boolean;
  on?: string | null;
}

/** How many times the next number is tried after a clash (ARCH-21, numbering). */
const RETRIES = 3;

export class BranchError extends PeddError {}

/** Every change ID a remote holds: the base's changes/ and history, and every branch's changes/. */
function changeSources(git: Git, ws: Workspace): (string | string[])[] {
  const base = git.remoteSha(ws.branches.base);
  if (!base) throw new BranchError(`the base "${ws.branches.base}" is not on ${git.remote}: set branches.base in workspace.yaml`);
  const sources: (string | string[])[] = [git.paths(base, `${ws.spec}/changes`), git.show(base, `${ws.spec}/history/history.jsonl`) || ''];
  for (const b of git.remoteBranches()) sources.push(git.paths(git.remoteSha(b)!, `${ws.spec}/changes`));
  return sources;
}

/** The remote branches that hold `changes/<id>/`, other than the base. */
function branchesHolding(git: Git, ws: Workspace, id: string): string[] {
  return git
    .remoteBranches()
    .filter((b) => b !== ws.branches.base && b !== ws.production && git.paths(git.remoteSha(b)!, `${ws.spec}/changes/${id}`).length > 0);
}

/** The change branch of a change, given as `DEV-nnn` or as the branch's name, with its ID and slug. */
export function findChange(git: Git, ws: Workspace, ref: string): ChangeRef {
  if (isChangeId(ref)) {
    const base = git.remoteSha(ws.branches.base)!;
    const all = branchesHolding(git, ws, ref).filter((b) => parseName(b, ws.branches)?.kind === 'change');
    // A change chained on it holds its folder too: the change's branch is the one chained on none of them.
    const holders = all.filter((h) => !all.some((o) => o !== h && chainedOn(git, ws, git.remoteSha(h)!, git.remoteSha(o)!, base)));
    if (!holders.length) throw new BranchError(`no change branch on ${git.remote} holds ${ws.spec}/changes/${ref}/`);
    if (holders.length > 1) throw new BranchError(`${ref} is on several change branches: ${holders.join(', ')}. Resolve the clash first`);
    return { id: ref, branch: holders[0], ...parseName(holders[0], ws.branches)! } as ChangeRef;
  }
  const parsed = parseName(ref, ws.branches);
  if (parsed?.kind !== 'change') throw new BranchError(`"${ref}" is not a change branch name (${ws.branches.change}) nor a DEV-nnn`);
  const sha = git.remoteSha(ref);
  if (!sha) throw new BranchError(`"${ref}" is not on ${git.remote}`);
  const base = git.remoteSha(ws.branches.base);
  const onBase = new Set(git.paths(base!, `${ws.spec}/changes`).map((p) => p.split('/')[2]));
  const ids = [...new Set(git.paths(sha, `${ws.spec}/changes`).map((p) => p.slice(`${ws.spec}/changes/`.length).split('/')[0]))].filter(
    (d) => isChangeId(d) && !onBase.has(d),
  );
  return { id: ids.length === 1 ? ids[0] : null, branch: ref, ...parsed } as ChangeRef;
}

function definitionText(id: string, slug: string): string {
  return writeDefinition({ status: 'draft', items: [], summary: '' }).replace('\n## Items', `\n# ${id} · ${slug}\n\n## Items`);
}

/**
 * The first commit a branch has that `base` lacks (a change's request commit), or null. A branch that
 * holds it was cut from that branch, however far either moved since.
 */
export function firstOwn(git: Git, head: string, base: string): string | null {
  const own = git.only(head, base);
  return own.length ? own[own.length - 1] : null;
}

/** The changes/<DEV>/ folders a commit holds that `base` lacks. */
export function newChanges(git: Git, ws: Workspace, sha: string, base: string): Set<string> {
  const ids = (c: string) =>
    git
      .paths(c, `${ws.spec}/changes`)
      .map((p) => p.slice(`${ws.spec}/changes/`.length).split('/')[0])
      .filter((d) => isChangeId(d));
  const onBase = new Set(ids(base));
  return new Set(ids(sha).filter((d) => !onBase.has(d)));
}

/**
 * Whether `x` is chained on `y` (DEC-55): it holds y's first commit, and a change of its own that y does
 * not hold. A copy of y with no request of its own is not chained: it is cut from the wrong branch.
 */
export function chainedOn(git: Git, ws: Workspace, x: string, y: string, base: string): boolean {
  const first = firstOwn(git, y, base);
  if (!first || !git.isAncestor(first, x)) return false;
  const below = newChanges(git, ws, y, base);
  return [...newChanges(git, ws, x, base)].some((id) => !below.has(id));
}

/**
 * The branch of a change or a request, numbered, holding only its definition: from the base; with
 * `urgent`, a fix from production (ARCH-08); with `on`, from the branch of a change not yet merged, its PR
 * to target that branch (ARCH-06, a chained change).
 */
export function cutChange(
  git: Git,
  ws: Workspace,
  { slug: raw, track, urgent = false, on, push = true }: { slug?: string; track?: string; urgent?: boolean; on?: string; push?: boolean },
): Cut {
  const slug = slugify(raw || '');
  if (!slug) throw new BranchError('a change needs a slug: pedd branch change <slug>');
  if (track && RETIRED_TRACKS[track]) throw new BranchError(`track "${track}" is gone (DEC-48): ${RETIRED_TRACKS[track]}`);
  if (track && !TRACK_PREFIX[track])
    throw new BranchError(`track "${track}" has no branch prefix in ARCH-06: one of ${Object.keys(TRACK_PREFIX).join(', ')}`);
  if (urgent && track && track !== 'fix') throw new BranchError(`--urgent is a fix (ARCH-08): --track fix, not ${track}`);
  if (urgent && on) throw new BranchError('an urgent fix is cut from production, never chained: drop --on');
  const name = formatName(ws.branches.change, { prefix: TRACK_PREFIX[urgent ? 'fix' : track || 'full'], slug });
  git.fetch();
  let from = urgent ? ws.production : ws.branches.base;
  let below: ChangeRef | null = null;
  if (on) {
    below = findChange(git, ws, on);
    if (git.isAncestor(git.remoteSha(below.branch)!, git.remoteSha(ws.branches.base)!))
      throw new BranchError(`${below.branch} is already merged into ${ws.branches.base}: cut the change from the base, without --on`);
    from = below.branch;
  }
  const fromSha = git.remoteSha(from);
  if (!fromSha) throw new BranchError(`"${from}" is not on ${git.remote}`);
  if (git.remoteSha(name)) throw new BranchError(`${name} already exists on ${git.remote}: pick another slug`);
  const chain = below ? below.id || below.branch : null;

  const clashed: string[] = [];
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const id = nextChangeId(...changeSources(git, ws), clashed);
    const path = `${ws.spec}/changes/${id}/definition.md`;
    const commit = git.commitFiles(fromSha, { [path]: definitionText(id, slug) }, `${id} · request: ${slug}`);
    if (!push) return { branch: name, id, from, commit, pushed: false, on: chain };
    if (!git.pushNew(commit, name)) throw new BranchError(`${name} was created on ${git.remote} by someone else meanwhile: pick another slug`);
    git.fetch();
    const others = branchesHolding(git, ws, id).filter((b) => b !== name);
    if (!others.length) {
      git.track(name);
      return { branch: name, id, from, commit, pushed: true, clashed, on: chain };
    }
    git.deleteRemote(name);
    clashed.push(id);
  }
  throw new BranchError(`numbering clashed ${RETRIES + 1} times (${clashed.join(', ')}): try again`);
}

/** An edit branch of an agreed request, numbered per change (ARCH-21, edit branch). */
export function cutEdit(git: Git, ws: Workspace, { change, push = true }: { change: string; push?: boolean }): Cut {
  git.fetch();
  const c = findChange(git, ws, change);
  if (!c.id) throw new BranchError(`${c.branch} holds no single changes/<DEV>/ folder`);
  const commit = git.remoteSha(c.branch)!;
  const def = git.show(commit, `${ws.spec}/changes/${c.id}/definition.md`);
  if (def == null) throw new BranchError(`${c.branch} has no ${ws.spec}/changes/${c.id}/definition.md`);
  const status = readDefinition(def).status;
  if (status !== 'agreed')
    throw new BranchError(`${c.id}'s definition is "${status || 'without status'}", not agreed: it is edited on ${c.branch} itself`);
  const pattern = ws.branches.edit;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const taken = git
      .remoteBranches()
      .map((b) => parseName(b, ws.branches))
      .filter((p) => p?.kind === 'edit' && p.change === c.id)
      .map((p) => Number(p!.n));
    const name = formatName(pattern, { change: c.id, n: Math.max(0, ...taken) + 1 });
    if (!push) return { branch: name, from: c.branch, id: c.id, commit, pushed: false };
    if (git.pushNew(commit, name)) {
      git.track(name);
      return { branch: name, from: c.branch, id: c.id, commit, pushed: true };
    }
    git.fetch();
  }
  throw new BranchError(`edit numbering for ${c.id} clashed ${RETRIES + 1} times: try again`);
}

/**
 * The rename at approval (ARCH-21): the prefix of the computed track and, when the tracker links
 * branches by issue key, the issue's key: feat/automations → feat/rec-412-automations.
 */
export function renameChange(
  git: Git,
  ws: Workspace,
  { change, track, key, push = true }: { change: string; track: string; key?: string; push?: boolean },
): Cut {
  if (track && RETIRED_TRACKS[track]) throw new BranchError(`track "${track}" is gone (DEC-48): ${RETIRED_TRACKS[track]}`);
  if (!TRACK_PREFIX[track]) throw new BranchError(`the rename needs the computed track: --track ${Object.keys(TRACK_PREFIX).join('|')}`);
  git.fetch();
  const c = findChange(git, ws, change);
  const k = key ? slugify(key) : '';
  const slug = k && !c.slug.startsWith(`${k}-`) ? `${k}-${c.slug}` : c.slug;
  const name = formatName(ws.branches.change, { prefix: TRACK_PREFIX[track], slug });
  if (name === c.branch) return { branch: name, from: c.branch, id: c.id, renamed: false };
  // What was cut from it: its edit branches, and the changes chained on it.
  const mine = git.remoteSha(c.branch)!,
    base = git.remoteSha(ws.branches.base)!;
  const children = git.remoteBranches().filter((b) => {
    if (b === c.branch) return false;
    const p = parseName(b, ws.branches);
    return (p?.kind === 'edit' && p.change === c.id) || (p?.kind === 'change' && chainedOn(git, ws, git.remoteSha(b)!, mine, base));
  });
  if (children.length)
    throw new BranchError(`branches were cut from ${c.branch} before the rename: ${children.join(', ')}. The rename comes first (ARCH-21)`);
  if (git.remoteSha(name)) throw new BranchError(`${name} already exists on ${git.remote}`);
  const commit = git.remoteSha(c.branch)!;
  if (push) {
    if (!git.pushNew(commit, name)) throw new BranchError(`${name} was created on ${git.remote} meanwhile`);
    git.deleteRemote(c.branch);
    if (git.run(['rev-parse', '--verify', '--quiet', `refs/heads/${c.branch}`], { allowFail: true }))
      git.run(['branch', '--quiet', '-m', c.branch, name]);
    git.run(['branch', '--quiet', `--set-upstream-to=${git.remote}/${name}`, name], { allowFail: true });
    git.track(name);
  }
  return { branch: name, from: c.branch, id: c.id, commit, renamed: true, pushed: push };
}
