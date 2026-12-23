// `pedd affected`, `pedd status` and the `coverage` check (DEC-75).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { main } from '../dist/cli.js';
import { repo, write } from './helpers.ts';

const fm = (t: string) => `---\ntitle: ${t}\ndescription: ${t}\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-22"\n---\n\n`;
const FILES = {
  'workspace.yaml': 'project: t\nbranches:\n  base: dev\n',
  'spec/foundations/domain/order.md': `${fm('Order')}# ENT-01 · Order\n\nOne.\n`,
  'spec/foundations/rules/r.md': `${fm('R')}## RULE-01 · One a day [#rule-01]\n\nAlways.\n`,
  'spec/foundations/domain/box.md': `${fm('Box')}# ENT-02 · Box\n\nCounted by \`RULE-01\`.\n`,
};
async function run(cwd: string, ...args: string[]) {
  const out: string[] = [],
    err: string[] = [];
  const code = await main(args, { cwd, out: (s) => out.push(s), err: (s) => err.push(s) });
  return { code, out: out.join('\n'), err: err.join('\n') };
}
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const rule = { 'spec/foundations/rules/r.md': FILES['spec/foundations/rules/r.md'].replace('Always.', 'Twice.') };

test('pedd affected fails while something is left to review, and passes once it is said why (ARCH-35)', async () => {
  const { work } = repo(FILES);
  const at = git(work, 'rev-parse', 'HEAD');
  assert.equal((await run(work, 'affected', '--against', at)).code, 0);
  write(work, rule);
  const r = await run(work, 'affected', '--against', at);
  assert.equal(r.code, 1);
  assert.match(r.out, /Business Change · enters through Rules/);
  assert.match(r.out, /ENT-02 · Box · uses RULE-01/);
  const check = await run(work, 'check', '--only', 'coverage', '--against', at);
  assert.equal(check.code, 0, 'it warns, and never fails');
  assert.match(check.out, /RULE-01 changed, and what uses it was not looked at: ENT-02/);
  assert.match(check.out, /holds no development/);
  write(work, {
    'spec/changes/DEV-001/definition.md': `${fm('DEV-001')}## No impact\n\n| Changed | In | Why |\n|---|---|---|\n| RULE-01 | Entities | It counts the same |\n`,
  });
  assert.equal((await run(work, 'affected', '--against', at)).code, 0);
  assert.match((await run(work, 'check', '--only', 'coverage', '--against', at)).out, /DEV-001 says no origin/);
  assert.equal((await run(work, 'affected', '--against', 'nowhere')).code, 2);
});

test('pedd affected --branches says where an open branch crosses this one (ARCH-35)', async () => {
  const { work } = repo(FILES);
  const base = git(work, 'rev-parse', 'HEAD');
  git(work, 'checkout', '-q', '-b', 'feat/other');
  write(work, { 'spec/foundations/domain/box.md': `${FILES['spec/foundations/domain/box.md']}\nIt is by \`RULE-01\`, twice.\n` });
  git(work, 'add', '-A');
  git(work, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'other');
  git(work, 'update-ref', 'refs/remotes/origin/feat/other', 'HEAD');
  git(work, 'checkout', '-q', '-b', 'feat/mine', base);
  write(work, rule);
  git(work, 'add', '-A');
  git(work, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'mine');
  assert.match((await run(work, 'affected', '--against', base, '--branches')).err, /feat\/other: RULE-01 and ENT-02: one is used by the other/);
});

test('pedd status counts the items and says the next step (TRC F1)', async () => {
  const { work } = repo(FILES);
  const r = await run(work, 'status');
  assert.equal(r.code, 0);
  assert.match(r.out, /2 of 19 items written/);
  assert.match(r.out, /Next: Goal Definition · what is in and what is out/);
  assert.match(r.out, /The client confirms it · for the Business Summary, which unlocks the mockup/);
  assert.equal(JSON.parse((await run(work, 'status', '--json')).out).next.key, 'goal-definition');
});
