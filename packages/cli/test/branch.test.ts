import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readDefinition, writeDefinition } from '@openpedd/reader';
import { cutChange, cutEdit, findChange, renameChange } from '../dist/branch/cut.js';
import { readWorkspace } from '../dist/lib/workspace.js';
import { commitOn, repo, sh } from './helpers.ts';

const base = {
  'spec/changes/CHG-003/definition.md': '---\nstatus: agreed\n---\n',
  'spec/changes/archive/CHG-005/report.md': '# done\n',
  'spec/history/history.jsonl': '{"path": "a.md", "change": "CHG-007"}\n',
};

test('pedd branch change: from the base, numbered past the base, its history and every branch', () => {
  const r = repo(base);
  const ws = readWorkspace(r.work);
  sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/feat/other');
  commitOn(r, 'feat/other', { 'spec/changes/CHG-009/definition.md': '---\nstatus: draft\n---\n' });
  const out = cutChange(r.git, ws, { slug: 'Automations' });
  assert.equal(out.branch, 'feat/automations');
  assert.equal(out.id, 'DEV-010');
  assert.equal(out.from, 'dev');
  const sha = sh(r.work, 'rev-parse', 'origin/feat/automations');
  assert.equal(sh(r.work, 'rev-parse', `${sha}^`), sh(r.work, 'rev-parse', 'origin/dev'));
  assert.deepEqual(sh(r.work, 'diff', '--name-only', 'origin/dev', sha).split('\n'), ['spec/changes/DEV-010/definition.md']);
  const def = readDefinition(sh(r.work, 'show', `${sha}:spec/changes/DEV-010/definition.md`));
  assert.equal(def.status, 'draft');
  assert.equal(sh(r.work, 'rev-parse', '--abbrev-ref', 'feat/automations@{upstream}'), 'origin/feat/automations');
  assert.throws(() => cutChange(r.git, ws, { slug: 'automations' }), /already exists/);
});

test('pedd branch change: the prefix follows the track; an urgent fix is cut from production; the retired tracks say what replaced them', () => {
  const r = repo(base);
  const ws = readWorkspace(r.work);
  assert.equal(cutChange(r.git, ws, { slug: 'typo', track: 'fix' }).branch, 'fix/typo');
  const hot = cutChange(r.git, ws, { slug: 'login', urgent: true });
  assert.equal(hot.branch, 'fix/login');
  assert.equal(hot.from, 'main');
  assert.equal(hot.id, 'DEV-009');
  assert.throws(() => cutChange(r.git, ws, { slug: 'x', track: 'hotfix' }), /gone \(DEC-48\): --track fix --urgent/);
  assert.throws(() => cutChange(r.git, ws, { slug: 'x', track: 'story' }), /gone \(DEC-48\): --track full/);
  assert.throws(() => cutChange(r.git, ws, { slug: 'x', track: 'chore', urgent: true }), /--urgent is a fix/);
  assert.throws(() => cutChange(r.git, ws, { slug: 'x', track: 'nope' }), /no branch prefix/);
});

test('pedd branch change: a clash on the number tries the next', () => {
  const r = repo(base);
  const ws = readWorkspace(r.work);
  // Another branch takes DEV-008 between our read and our push.
  const push = r.git.pushNew.bind(r.git);
  let once = true;
  r.git.pushNew = (commit, branch) => {
    if (once) {
      once = false;
      sh(r.work, 'push', '--quiet', 'origin', 'origin/dev:refs/heads/feat/rival');
      commitOn(r, 'feat/rival', { 'spec/changes/DEV-008/definition.md': 'x' });
    }
    return push(commit, branch);
  };
  const out = cutChange(r.git, ws, { slug: 'mine' });
  assert.equal(out.id, 'DEV-009');
  assert.deepEqual(out.clashed, ['DEV-008']);
  assert.equal(
    sh(r.work, 'ls-tree', '--name-only', 'origin/feat/mine', 'spec/changes/'),
    'spec/changes/CHG-003\nspec/changes/DEV-009\nspec/changes/archive',
  );
});

test('pedd branch change --on: chained on a change not yet merged, cut from its branch (DEC-55)', () => {
  const r = repo(base);
  const ws = readWorkspace(r.work);
  const below = cutChange(r.git, ws, { slug: 'automations' });
  assert.deepEqual(findChange(r.git, ws, below.id!), {
    id: below.id,
    branch: 'feat/automations',
    kind: 'change',
    prefix: 'feat',
    slug: 'automations',
  });
  commitOn(r, 'feat/automations', { 'apps/a.js': '1' });
  const tip = sh(r.work, 'rev-parse', 'origin/feat/automations');
  const up = cutChange(r.git, ws, { slug: 'exports', on: below.id! });
  assert.equal(up.branch, 'feat/exports');
  assert.equal(up.from, 'feat/automations');
  assert.equal(up.on, below.id);
  assert.equal(sh(r.work, 'rev-parse', 'origin/feat/exports^'), tip);
  assert.equal(cutChange(r.git, ws, { slug: 'imports', on: 'feat/automations' }).from, 'feat/automations');
  assert.throws(() => cutChange(r.git, ws, { slug: 'y', on: 'DEV-099' }), /no change branch/);
  assert.throws(() => cutChange(r.git, ws, { slug: 'y', urgent: true, on: below.id! }), /never chained/);
  // Once the one below is merged, a new change is cut from the base.
  sh(r.work, 'checkout', '--quiet', '-B', 'tmp-dev', 'origin/dev');
  sh(r.work, 'merge', '--quiet', '--no-ff', '-m', 'Merge feat/automations', 'origin/feat/automations');
  sh(r.work, 'push', '--quiet', 'origin', 'HEAD:refs/heads/dev');
  sh(r.work, 'checkout', '--quiet', 'main');
  assert.throws(() => cutChange(r.git, ws, { slug: 'late', on: 'feat/automations' }), /already merged into dev/);
});

test('pedd branch edit: only for an agreed definition, numbered per change', () => {
  const r = repo(base);
  const ws = readWorkspace(r.work);
  const c = cutChange(r.git, ws, { slug: 'automations' });
  assert.throws(() => cutEdit(r.git, ws, { change: c.id! }), /"draft", not agreed/);
  commitOn(r, 'feat/automations', {
    [`spec/changes/${c.id}/definition.md`]: writeDefinition({ status: 'agreed', agreed: { by: 'Ana', at: '2026-11-20T10:00' }, items: [] }),
  });
  assert.equal(cutEdit(r.git, ws, { change: c.id! }).branch, `edit/${c.id}-1`);
  assert.equal(cutEdit(r.git, ws, { change: c.id! }).branch, `edit/${c.id}-2`);
});

test("pedd branch rename: the track's prefix and the issue key, once, before any branch is cut from it", () => {
  const r = repo(base);
  const ws = readWorkspace(r.work);
  const c = cutChange(r.git, ws, { slug: 'automations' });
  const tip = sh(r.work, 'rev-parse', 'origin/feat/automations');
  const out = renameChange(r.git, ws, { change: c.id!, track: 'full', key: 'REC-412' });
  assert.equal(out.branch, 'feat/rec-412-automations');
  assert.equal(sh(r.work, 'rev-parse', 'origin/feat/rec-412-automations'), tip);
  assert.equal(r.git.remoteSha('feat/automations'), null);
  assert.equal(renameChange(r.git, ws, { change: c.id!, track: 'full', key: 'REC-412' }).renamed, false);
  const fix = renameChange(r.git, ws, { change: c.id!, track: 'fix' });
  assert.equal(fix.branch, 'fix/rec-412-automations');
  cutChange(r.git, ws, { slug: 'exports', on: c.id! });
  assert.throws(() => renameChange(r.git, ws, { change: c.id!, track: 'chore' }), /before the rename: feat\/exports/);
  assert.throws(() => renameChange(r.git, ws, { change: c.id!, track: 'story' }), /gone \(DEC-48\)/);
});
