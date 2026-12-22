import assert from 'node:assert/strict';
import { test } from 'node:test';
import { writeDefinition } from '@openpedd/reader';
import { checkBranch } from '../dist/branch/check.js';
import { cutChange, cutEdit } from '../dist/branch/cut.js';
import { readWorkspace } from '../dist/lib/workspace.js';
import { commitOn, repo, sh } from './helpers.ts';

function setup() {
  const r = repo({ 'spec/history/history.jsonl': '' });
  const ws = readWorkspace(r.work);
  const c = cutChange(r.git, ws, { slug: 'automations' });
  return { r, ws, c, check: (head: string, target: string) => checkBranch(r.git, ws, { head, target, commit: `origin/${head}` }) };
}

/** Merges a branch into the base with a merge commit and deletes it, as the PR's merge does (DEC-55). */
function land(r: { work: string }, branch: string) {
  sh(r.work, 'fetch', '--quiet', 'origin');
  sh(r.work, 'checkout', '--quiet', '-B', 'tmp-dev', 'origin/dev');
  sh(r.work, 'merge', '--quiet', '--no-ff', '-m', `Merge ${branch}`, `origin/${branch}`);
  sh(r.work, 'push', '--quiet', 'origin', 'HEAD:refs/heads/dev', `:refs/heads/${branch}`);
  sh(r.work, 'checkout', '--quiet', 'main');
  sh(r.work, 'fetch', '--quiet', '--prune', 'origin');
}

test('branch check: a change into the base, an urgent fix into production and back into the base, an edit into its change', () => {
  const { r, ws, check } = setup();
  commitOn(r, 'feat/automations', { 'apps/a.js': '1' });
  assert.equal(check('feat/automations', 'dev').ok, true);
  commitOn(r, 'dev', { 'apps/dev-only.js': '1' });
  const hot = cutChange(r.git, ws, { slug: 'login', urgent: true });
  commitOn(r, hot.branch, { 'apps/login.js': '1' });
  assert.equal(check(hot.branch, 'main').ok, true);
  assert.equal(check(hot.branch, 'dev').ok, true, 'merged back into the base by its own PR');
});

test('branch check: a fix cut from the base cannot go to production; a feature never goes to production', () => {
  const { r, ws, check } = setup();
  commitOn(r, 'dev', { 'apps/dev-only.js': '1' });
  const fix = cutChange(r.git, ws, { slug: 'typo', track: 'fix' });
  const out = check(fix.branch, 'main');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /carries 1 commit\(s\) of dev that main lacks: an urgent fix is cut from production/);
  assert.equal(out.fix, 'pedd branch change <slug> --urgent');
  const feat = check('feat/automations', 'main');
  assert.equal(feat.ok, false);
  assert.match(feat.problems[0], /merges into the base, dev, or into the change branch it is chained on; this PR targets main/);
});

test('branch check: a chained change targets the branch below, which is not blamed for it; once that merges, it targets the base (DEC-55)', () => {
  const { r, ws, c, check } = setup();
  commitOn(r, 'feat/automations', { 'apps/a.js': '1' });
  const up = cutChange(r.git, ws, { slug: 'exports', on: c.id! });
  commitOn(r, up.branch, { 'apps/e.js': '1' });
  commitOn(r, 'feat/automations', { 'apps/a.js': '2' }, 'feat(a): the one below moves on');
  assert.equal(check(up.branch, 'feat/automations').ok, true);
  assert.equal(check('feat/automations', 'dev').ok, true, 'the change below is not held against the one chained on it');
  const early = check(up.branch, 'dev');
  assert.equal(early.ok, false);
  assert.match(early.problems[0], /it is chained on feat\/automations, so its PR targets feat\/automations until that one merges/);
  assert.equal(early.fix, 'retarget the PR to feat/automations');
  sh(r.work, 'push', '--quiet', 'origin', 'origin/feat/automations:refs/heads/feat/automations-kept');
  land(r, 'feat/automations');
  assert.equal(check(up.branch, 'dev').ok, true, 'retargeted to the base after the merge commit: no conflict, no other change');
  const late = check(up.branch, 'feat/automations-kept');
  assert.match(late.problems[0], /feat\/automations-kept is already merged into dev/);
  assert.equal(late.fix, 'retarget the PR to dev');
});

test('branch check: a change that targets another change branch it was not cut from fails', () => {
  const { r, ws, check } = setup();
  const other = cutChange(r.git, ws, { slug: 'billing' });
  const out = check(other.branch, 'feat/automations');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /targets feat\/automations but was not cut from it/);
  assert.match(out.fix!, /pedd branch change <slug> --on feat\/automations/);
});

test('branch check: a name that is no work branch fails, with the command that fixes it', () => {
  const { r, check } = setup();
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/build/pedd-cli');
  const out = check('build/pedd-cli', 'dev');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /not named as a work branch/);
  assert.match(out.fix!, /^pedd branch change <slug>/);
});

test('branch check: a change cut from another change fails; both are named, git cannot tell which', () => {
  const { r, check } = setup();
  commitOn(r, 'feat/automations', { 'apps/x.js': '1' });
  sh(r.work, 'push', '--quiet', 'origin', 'origin/feat/automations:refs/heads/feat/billing');
  commitOn(r, 'feat/billing', { 'apps/y.js': '1' });
  const out = check('feat/billing', 'dev');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /shares 2 commit\(s\) with feat\/automations that dev does not have/);
  assert.match(out.fix!, /^pedd branch change/);
  assert.match(check('feat/automations', 'dev').problems[0], /with feat\/billing/);
});

test('branch check: a change branch holding two new changes was cut from another', () => {
  const { r, check } = setup();
  commitOn(r, 'feat/automations', { 'spec/changes/DEV-002/definition.md': 'x' });
  const out = check('feat/automations', 'dev');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /holds 2 new changes \(DEV-001, DEV-002\)/);
});

test("branch check: on the checked-out head (the default, as in CI), HEAD is that branch, not the remote's HEAD", () => {
  const { r, ws } = setup();
  commitOn(r, 'feat/automations', { 'spec/changes/DEV-002/definition.md': 'x' });
  sh(r.work, 'remote', 'set-head', 'origin', 'dev');
  sh(r.work, 'checkout', '--quiet', '-B', 'pr-head', 'origin/feat/automations');
  assert.equal(r.git.sha('HEAD'), sh(r.work, 'rev-parse', 'origin/feat/automations'));
  const out = checkBranch(r.git, ws, { head: 'feat/automations', target: 'dev' });
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /holds 2 new changes \(DEV-001, DEV-002\)/);
});

test('branch check: a PR from the short branch of a task fails: a task is a commit on the change branch', () => {
  const { r, check } = setup();
  sh(r.work, 'push', '--quiet', 'origin', 'origin/feat/automations:refs/heads/feat/automations--1-2');
  const out = check('feat/automations--1-2', 'feat/automations');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /not named as a work branch/);
  assert.match(out.fix!, /a task is a commit on the change branch, never a PR \(ARCH-06\): merge its short branch locally into feat\/automations/);
});

test('branch check: an edit branch goes to the change holding its folder, and holds only the definition', () => {
  const { r, ws, c, check } = setup();
  commitOn(r, 'feat/automations', { [`spec/changes/${c.id}/definition.md`]: writeDefinition({ status: 'agreed', items: [] }) });
  const e = cutEdit(r.git, ws, { change: c.id! });
  commitOn(r, e.branch, {
    [`spec/changes/${c.id}/definition.md`]: writeDefinition({ status: 'agreed', items: [{ item: 'Main flow', state: 'answered', words: 'Pay' }] }),
  });
  assert.equal(check(e.branch, 'feat/automations').ok, true);
  commitOn(r, e.branch, { 'apps/z.js': '1' });
  const out = check(e.branch, 'feat/automations');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /changes only spec\/changes\/DEV-001\/definition.md; it also changes apps\/z.js/);
  assert.equal(check(e.branch, 'dev').ok, false);
});

test('branch check: two changes on one chained branch fail as two changes, not as a retarget to the branch it already targets', () => {
  const { r, ws, c, check } = setup();
  const up = cutChange(r.git, ws, { slug: 'exports', on: c.id! });
  commitOn(r, up.branch, { 'spec/changes/DEV-099/definition.md': 'x' });
  const out = check(up.branch, 'feat/automations');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /holds 2 new changes \(DEV-002, DEV-099\) that feat\/automations lacks: a branch holds one change/);
  assert.equal(out.fix, 'pedd branch change <slug> --on <change>');
});

test('branch check: the base into production is a promotion, with every change it holds and others open (ARCH-08)', () => {
  const { r, ws, check } = setup();
  cutChange(r.git, ws, { slug: 'exports' });
  land(r, 'feat/automations');
  land(r, 'feat/exports');
  cutChange(r.git, ws, { slug: 'billing' });
  const out = check('dev', 'main');
  assert.deepEqual(out, { ok: true, kind: 'promotion', head: 'dev', target: 'main', problems: [], fix: null, warnings: [] });
});

test('branch check: with staging, a promotion goes one environment at a time', () => {
  const { r, ws } = setup();
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/release');
  const staged = { ...ws, promotion: ['dev', 'release', 'main'] };
  const check = (head: string, target: string) => checkBranch(r.git, staged, { head, target, commit: `origin/${head}` });
  assert.equal(check('dev', 'release').ok, true);
  assert.equal(check('release', 'main').ok, true);
  const skip = check('dev', 'main');
  assert.equal(skip.ok, false);
  assert.match(skip.problems[0], /dev is promoted to release, one environment at a time \(dev → release → main\); this PR targets main/);
  assert.equal(skip.fix, 'retarget the PR to release');
  assert.equal(check('release', 'dev').ok, false);
});

test('branch check: production is promoted nowhere, and the base does not go into a change branch', () => {
  const { check } = setup();
  const back = check('main', 'dev');
  assert.equal(back.ok, false);
  assert.match(back.problems[0], /main is the last environment/);
  assert.equal(check('dev', 'feat/automations').ok, false);
});

test("branch check: a fork's branch called as the base is no promotion: its commit is not on this repository's", () => {
  const { r, ws } = setup();
  sh(r.work, 'checkout', '--quiet', '-B', 'fork-dev', 'origin/dev');
  sh(r.work, 'commit', '--quiet', '--allow-empty', '-m', 'feat: from a fork');
  const out = checkBranch(r.git, ws, { head: 'dev', target: 'main' });
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /not on this repository's dev/);
});

test('branch check: a Dependabot branch is a chore into the base; a claude/ branch is told how to be renamed (DEC-63)', () => {
  const { r, check } = setup();
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/dependabot/npm_and_yarn/zod-4');
  commitOn(r, 'dependabot/npm_and_yarn/zod-4', { 'package.json': '{}' });
  assert.equal(check('dependabot/npm_and_yarn/zod-4', 'dev').ok, true);
  const out = check('dependabot/npm_and_yarn/zod-4', 'main');
  assert.equal(out.ok, false);
  assert.match(out.problems[0], /merges into the base, dev; this PR targets main/);
  assert.match(check('claude/busy-hopper', 'dev').fix ?? '', /^git branch -m /);
});

test('branch check: a change branch with no changes/<DEV>/ of its own warns, and still passes (DEC-67)', () => {
  const { r, check } = setup();
  commitOn(r, 'feat/automations', { 'apps/a.js': '1' });
  assert.deepEqual(check('feat/automations', 'dev').warnings, [], 'cut by pedd branch: its folder says where it comes from');
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/chore/loose');
  sh(r.work, 'fetch', '--quiet', 'origin');
  commitOn(r, 'chore/loose', { 'apps/b.js': '1' });
  const loose = check('chore/loose', 'dev');
  assert.equal(loose.ok, true);
  assert.match(loose.warnings[0], /holds no changes\/<DEV>\/ of its own: nobody can tell where it comes from/);
});

test('branch check: a release goes into production and into the base, and only a fix cut from it goes in (ARCH-08)', () => {
  const { r, check } = setup();
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/release/january', 'origin/dev:refs/heads/fix/total');
  commitOn(r, 'release/january', { 'apps/a.js': '1' });
  assert.deepEqual(
    [check('release/january', 'main').ok, check('release/january', 'dev').ok, check('release/january', 'main').kind],
    [true, true, 'release'],
  );
  assert.match(check('release/january', 'feat/automations').problems[0], /merges into production, main, and into the base, dev/);
  assert.equal(check('fix/total', 'release/january').ok, true);
  assert.equal(check('feat/automations', 'release/january').ok, false, 'nothing new enters');
  commitOn(r, 'dev', { 'apps/new.js': '1' });
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/fix/late');
  commitOn(r, 'fix/late', { 'apps/late.js': '1' });
  assert.match(check('fix/late', 'release/january').problems[0], /a fix of a release is cut from it, and nothing new enters/);
});

test("branch check: a fork's branch called as a release is not one", () => {
  const { r, ws } = setup();
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/release/january');
  sh(r.work, 'fetch', '--quiet', 'origin');
  sh(r.work, 'checkout', '--quiet', '-B', 'fork', 'origin/dev');
  sh(r.work, 'commit', '--quiet', '--allow-empty', '-m', 'feat: from a fork');
  assert.match(checkBranch(r.git, ws, { head: 'release/january', target: 'main' }).problems[0], /not on this repository's release\/january/);
});
