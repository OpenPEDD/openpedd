// The branch check (ARCH-06, creating a branch; ARCH-13, it runs first in CI): a pull request whose
// head is not named as a work branch, targets the wrong branch, or was cut from another work branch
// fails, with the command that fixes it.
//
//   change   into the base; a fix also into production, cut from it (ARCH-08); a chained change into
//            the change branch it was cut from, until that one merges (DEC-55)
//   edit     into the change branch of its agreed request (ARCH-21)
//   dependabot  a branch Dependabot named, into the base, as a chore (DEC-63)
//   promotion  from the base, or an environment's branch, into the next environment's (ARCH-08)
//   release  release/<name>, into production and into the base; only a fix merges into it (ARCH-08)
import { isChangeId } from '@openpedd/reader';
import type { Git } from '../lib/git.js';
import type { Workspace } from '../lib/workspace.js';
import { chainedOn } from './cut.js';
import { PREFIXES, parseName } from './names.js';

/** A branch name read back: its kind and each placeholder. */
type Parsed = { kind: string } & Record<string, string>;

/** What `checkBranch` gives. */
export interface BranchCheck {
  ok: boolean;
  kind: string | null;
  head: string;
  target: string;
  problems: string[];
  fix: string | null;
  warnings: string[];
}

const folderOf = (path: string): string | undefined => path.split('/changes/')[1]?.split('/')[0];

const fixes: Record<string, (c?: string) => string> = {
  change: () => 'pedd branch change <slug> [--track full|fix|chore] [--urgent] [--on <change>]',
  edit: (c?: string) => `pedd branch edit ${c}`,
};

/** The change branch an edit branch belongs to, read from the remote. */
function changeBranchOf(git: Git, ws: Workspace, me: Parsed): string | null {
  return (
    git
      .remoteBranches()
      .filter((x) => parseName(x, ws.branches)?.kind === 'change')
      .find((x) => git.paths(git.remoteSha(x)!, `${ws.spec}/changes/${me.change}`).length > 0) || null
  );
}

/**
 * A promotion (ARCH-08): the whole branch into the next environment's, one step at a time. It holds every
 * change finished since the last, so what a change branch is asked does not apply.
 */
function checkPromotion(git: Git, ws: Workspace, { head, target, commit }: { head: string; target: string; commit: string }): BranchCheck {
  const steps = ws.promotion,
    next = steps[steps.indexOf(head) + 1];
  const result = (problem?: string, fix: string | null = null): BranchCheck => ({
    ok: !problem,
    kind: 'promotion',
    head,
    target,
    problems: problem ? [problem] : [],
    fix,
    warnings: [],
  });
  if (target !== next) {
    if (!next)
      return result(
        `${head} is the last environment: nothing is promoted from it; this PR targets ${target}`,
        'an urgent fix reaches the base by its own PR: pedd branch change <slug> --urgent',
      );
    return result(
      `${head} is promoted to ${next}, one environment at a time (${steps.join(' → ')}); this PR targets ${target}`,
      `retarget the PR to ${next}`,
    );
  }
  // The name alone proves nothing: a fork may call any branch by it.
  const headSha = git.sha(commit),
    own = git.remoteSha(head);
  if (!headSha || !own) return result(`the head "${head}" (${commit}) is not in this clone: check out with full history (fetch-depth: 0)`);
  if (!git.isAncestor(headSha, own))
    return result(
      `this PR's commit is not on this repository's ${head}: only what merged into ${head} is promoted`,
      `merge it into ${ws.branches.base} first, by its own PR`,
    );
  return result();
}

/** A release branch (ARCH-08): cut from the base, it takes fixes only, and merges into production and the base. */
const RELEASE = /^release\/.+/;

/** A release into production, or back into the base with the fixes made on it. */
function checkRelease(git: Git, ws: Workspace, { head, target, commit }: { head: string; target: string; commit: string }): BranchCheck {
  const into = [ws.production, ws.branches.base];
  const result = (problem?: string, fix: string | null = null): BranchCheck => ({
    ok: !problem,
    kind: 'release',
    head,
    target,
    problems: problem ? [problem] : [],
    fix,
    warnings: [],
  });
  if (!into.includes(target))
    return result(
      `a release merges into production, ${ws.production}, and into the base, ${ws.branches.base}; this PR targets ${target}`,
      `retarget the PR to ${ws.production}, and open another to ${ws.branches.base}`,
    );
  // As a promotion: a fork may call any branch a release.
  const headSha = git.sha(commit),
    own = git.remoteSha(head);
  if (!headSha || !own) return result(`the head "${head}" (${commit}) is not in this clone: check out with full history (fetch-depth: 0)`);
  if (!git.isAncestor(headSha, own))
    return result(`this PR's commit is not on this repository's ${head}`, `merge it into ${head} first, by its own PR`);
  return result();
}

/**
 * Checks one pull request.
 *
 * @param head    the head branch's name.
 * @param target  the branch it merges into.
 * @param commit  the head's commit; `HEAD` by default, which in CI is the PR's head checked out.
 * @returns { ok, kind, problems: string[], fix: string|null }
 */
export function checkBranch(
  git: Git,
  ws: Workspace,
  { head, target, commit = 'HEAD' }: { head: string; target: string; commit?: string },
): BranchCheck {
  const b = ws.branches;
  const problems: string[] = [],
    warnings: string[] = [];
  let fix: string | null = null;
  const result = (kind: string | null): BranchCheck => ({
    ok: problems.length === 0,
    kind,
    head,
    target,
    problems,
    fix: problems.length ? fix : null,
    warnings,
  });
  const targetIsChange = parseName(target, b)?.kind === 'change';
  const me = parseName(head, b);

  if (ws.promotion.includes(head)) return checkPromotion(git, ws, { head, target, commit });
  if (RELEASE.test(head)) return checkRelease(git, ws, { head, target, commit });

  // Dependabot names its own branches: one is a chore, with nothing of a change to check.
  if (!me && /^dependabot\//.test(head)) {
    if (target !== b.base) {
      problems.push(`a Dependabot branch merges into the base, ${b.base}; this PR targets ${target}`);
      fix = `set target-branch: ${b.base} in .github/dependabot.yml`;
    }
    return result('chore');
  }

  if (!me) {
    problems.push(`"${head}" is not named as a work branch: ${b.change.replace('{prefix}', PREFIXES.join('|'))} · ${b.edit}`);
    fix = targetIsChange
      ? `a task is a commit on the change branch, never a PR (ARCH-06): merge its short branch locally into ${target} and push that`
      : /^claude\//.test(head)
        ? `git branch -m ${b.change.replace('{prefix}', PREFIXES.join('|')).replace('{slug}', '<slug>')}, push it, and open the PR from it`
        : fixes.change();
    return result(null);
  }

  // Where it may merge (ARCH-06, the branches).
  const urgentTarget = me.kind === 'change' && me.prefix === 'fix' && target === ws.production && target !== b.base;
  const chained = me.kind === 'change' && targetIsChange && target !== head;
  const releaseFix = me.kind === 'change' && me.prefix === 'fix' && RELEASE.test(target);
  const owner = me.kind === 'edit' ? changeBranchOf(git, ws, me) : null;
  if (me.kind === 'change' && !(target === b.base || urgentTarget || chained || releaseFix)) {
    problems.push(
      `a change branch merges into the base, ${b.base}${me.prefix === 'fix' ? `, or production, ${ws.production}, when urgent` : ''}, or into the change branch it is chained on; this PR targets ${target}`,
    );
    fix = `retarget the PR to ${b.base}`;
  }
  if (me.kind === 'edit' && target !== owner) {
    problems.push(`an edit branch merges into its change branch, ${owner || 'which is not on the remote'}; this PR targets ${target}`);
    fix = owner ? `retarget the PR to ${owner}` : fixes.edit('<change>');
  }

  const headSha = git.sha(commit) || git.sha(head);
  const targetSha = git.sha(target);
  const baseSha = git.sha(b.base);
  if (!headSha) problems.push(`the head "${head}" (${commit}) is not in this clone: check out with full history (fetch-depth: 0)`);
  if (!targetSha) problems.push(`the target "${target}" is not in this clone: check out with full history (fetch-depth: 0)`);
  if (problems.length) return result(me.kind);

  // A chained change was cut from the branch it targets, and holds a change of its own (DEC-55).
  if (chained && baseSha) {
    if (git.isAncestor(targetSha!, baseSha)) {
      problems.push(`${target} is already merged into ${b.base}: a chained change targets the base once the one below merged`);
      fix = `retarget the PR to ${b.base}`;
      return result(me.kind);
    }
    if (!chainedOn(git, ws, headSha!, targetSha!, baseSha)) {
      problems.push(`${head} targets ${target} but was not cut from it: a chained change is cut with pedd branch change <slug> --on ${target}`);
      fix = `retarget the PR to ${b.base}, or cut it again: pedd branch change <slug> --on ${target}`;
      return result(me.kind);
    }
  }

  // An urgent fix is cut from production, and a release's from the release: it carries nothing the base has that they lack.
  if ((urgentTarget || releaseFix) && baseSha) {
    const baseOnly = new Set(git.only(baseSha, targetSha!));
    const carried = git.only(headSha!, targetSha!).filter((c) => baseOnly.has(c));
    if (carried.length) {
      problems.push(
        `${head} carries ${carried.length} commit(s) of ${b.base} that ${target} lacks: ${releaseFix ? 'a fix of a release is cut from it, and nothing new enters' : 'an urgent fix is cut from production'}`,
      );
      fix = releaseFix ? `cut it again from ${target}` : 'pedd branch change <slug> --urgent';
      return result(me.kind);
    }
  }

  // A change branch holds one new changes/<DEV>/ folder: two mean it carries another change.
  if (me.kind === 'change') {
    const onTarget = new Set(git.paths(targetSha!, `${ws.spec}/changes`).map(folderOf));
    const ids = [...new Set(git.paths(headSha!, `${ws.spec}/changes`).map(folderOf))].filter((d): d is string => isChangeId(d) && !onTarget.has(d));
    // A branch comes from somewhere: `pedd branch` writes its changes/<DEV>/ (DEC-67). One without it warns.
    if (!ids.length)
      warnings.push(
        `${head} holds no changes/<DEV>/ of its own: nobody can tell where it comes from. Cut it with pedd branch <issue>, which writes it (DEC-67)`,
      );
    if (ids.length > 1) {
      const below = baseSha
        ? git
            .remoteBranches()
            .find((o) => o !== head && o !== target && parseName(o, b)?.kind === 'change' && chainedOn(git, ws, headSha!, git.remoteSha(o)!, baseSha))
        : undefined;
      if (below) {
        problems.push(
          `${head} holds ${ids.length} new changes (${ids.join(', ')}): it is chained on ${below}, so its PR targets ${below} until that one merges`,
        );
        fix = `retarget the PR to ${below}`;
      } else {
        problems.push(
          `${head} holds ${ids.length} new changes (${ids.join(', ')}) that ${target} lacks: a branch holds one change; give each its own, chained on the one it needs`,
        );
        fix = 'pedd branch change <slug> --on <change>';
      }
    }
  }

  // None of its own commits is on another work branch, unless one is chained on the other: it holds
  // the other's first commit and a change of its own (DEC-55). An edit branch of a change is
  // cut from it. Otherwise git cannot tell which of two branches was cut from the other, so both are named.
  const mine = new Set(git.only(headSha!, targetSha!));
  for (const other of problems.length ? [] : git.remoteBranches()) {
    if ([head, target, b.base, ws.production].includes(other)) continue;
    const p = parseName(other, b);
    if (!p || (me.kind === 'change' && p.kind === 'edit')) continue;
    const otherSha = git.remoteSha(other);
    if (!otherSha) continue;
    if (baseSha && p.kind === 'change' && me.kind === 'change' && chainedOn(git, ws, otherSha, headSha!, baseSha)) continue;
    const shared = git.only(otherSha, targetSha!).filter((c) => mine.has(c));
    if (!shared.length) continue;
    if (baseSha && p.kind === 'change' && me.kind === 'change' && chainedOn(git, ws, headSha!, otherSha, baseSha)) {
      problems.push(
        `${head} holds ${shared.length} commit(s) of ${other} that ${target} lacks: it is chained on ${other}, so its PR targets ${other} until that one merges`,
      );
      fix = `retarget the PR to ${other}`;
    } else {
      problems.push(
        `${head} shares ${shared.length} commit(s) with ${other} that ${target} does not have: one of the two was cut from the other, not from ${target}`,
      );
      fix = me.kind === 'change' ? fixes.change() : fixes.edit(owner || '<change>');
    }
    break;
  }

  // An edit branch holds one edit to the definition (ARCH-21).
  if (me.kind === 'edit' && problems.length === 0) {
    const def = `${ws.spec}/changes/${me.change}/definition.md`;
    const others = git.changedFiles(headSha!, targetSha!).filter((f) => f !== def);
    if (others.length) problems.push(`an edit branch changes only ${def}; it also changes ${others.join(', ')}`);
  }
  return result(me.kind);
}
