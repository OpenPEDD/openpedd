import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatName, parseName, slugify } from '../dist/branch/names.js';
import { BRANCH_DEFAULTS as B } from '../dist/lib/workspace.js';

test('formatName: each kind from its pattern; an invalid slug is refused', () => {
  assert.equal(formatName(B.change, { prefix: 'feat', slug: 'automations' }), 'feat/automations');
  assert.equal(formatName(B.edit, { change: 'CHG-031', n: 1 }), 'edit/CHG-031-1');
  assert.throws(() => formatName(B.change, { prefix: 'feat', slug: 'Bad Slug' }), /not a valid/);
  assert.throws(() => formatName(B.change, { prefix: 'feat' }), /needs \{slug\}/);
});

test('parseName: a change branch or an edit branch; a task short branch, a stage branch and hotfix/ are none (DEC-48)', () => {
  assert.deepEqual(parseName('feat/rec-412-automations', B), { kind: 'change', prefix: 'feat', slug: 'rec-412-automations' });
  assert.deepEqual(parseName('fix/login', B), { kind: 'change', prefix: 'fix', slug: 'login' });
  assert.deepEqual(parseName('refactor/code-structure', B), { kind: 'change', prefix: 'refactor', slug: 'code-structure' });
  assert.deepEqual(parseName('edit/CHG-031-2', B), { kind: 'edit', change: 'CHG-031', n: '2' });
  assert.equal(parseName('feat/job-posts--1-2', B), null);
  for (const gone of ['hotfix/login', 'arch/automations', 'design/automations', 'impl/job-posts']) assert.equal(parseName(gone, B), null);
  assert.equal(parseName('task/job-posts-list-view', B), null);
  assert.equal(parseName('build/pedd-cli', B), null);
  assert.equal(parseName('feat/Automations', B), null);
});

test('slugify', () => {
  assert.equal(slugify('  Automatización de Jobs! '), 'automatizacion-de-jobs');
});
