// pedd install: a fresh project gets the skills and the judge with one command.

import assert from 'node:assert/strict';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { main } from '../dist/cli.js';

const REPO = fileURLToPath(new URL('../../..', import.meta.url));
const run = async (args: string[], cwd: string): Promise<{ code: number; out: string }> => {
  const out: string[] = [];
  const code = await main(args, { out: (s: string) => out.push(s), err: (s: string) => out.push(s), cwd });
  return { code, out: out.join('\n') };
};
const fresh = () => mkdtempSync(join(tmpdir(), 'pedd-install-'));

test('copies every skill and agent into .claude, without their tests (finding 1)', async () => {
  const dir = fresh();
  const { code, out } = await run(['install'], dir);
  assert.equal(code, 0, out);
  const skills = readdirSync(join(REPO, 'skills')).filter((n) => existsSync(join(REPO, 'skills', n, 'SKILL.md')));
  assert.deepEqual(readdirSync(join(dir, '.claude', 'skills')).sort(), skills.sort());
  assert.ok(existsSync(join(dir, '.claude', 'agents', 'design-judge.md')));
  assert.ok(existsSync(join(dir, '.claude', 'skills', 'design', 'scripts', 'sweep.ts')));
  assert.ok(!existsSync(join(dir, '.claude', 'skills', 'design', 'test')));
  // The judge's links to the design skill resolve where it is installed.
  assert.ok(existsSync(join(dir, '.claude', 'agents', '../skills/design/references/findings.md')));
  assert.match(out, /Not run: the permission rules/);
});

test('--link links them to the checkout; again, it relinks', async () => {
  const dir = fresh();
  await run(['install', '--link'], dir);
  assert.ok(lstatSync(join(dir, '.claude', 'skills', 'design')).isSymbolicLink());
  const { code, out } = await run(['install', '--link', '--from', REPO], dir);
  assert.equal(code, 0);
  assert.match(out, /skill design: relinked/);
});

test("keeps a folder of the same name that is not OpenPEDD's, unless --force", async () => {
  const dir = fresh();
  mkdirSync(join(dir, '.claude', 'skills', 'design'), { recursive: true });
  writeFileSync(join(dir, '.claude', 'skills', 'design', 'SKILL.md'), '# my own design skill\n');
  const kept = await run(['install'], dir);
  assert.equal(kept.code, 1);
  assert.match(readFileSync(join(dir, '.claude', 'skills', 'design', 'SKILL.md'), 'utf8'), /my own/);
  assert.equal((await run(['install', '--force'], dir)).code, 0);
  assert.match(readFileSync(join(dir, '.claude', 'skills', 'design', 'SKILL.md'), 'utf8'), /Source: OpenPEDD/);
});

test('--from a folder with no skills says what to pass', async () => {
  const { code, out } = await run(['install', '--from', fresh()], fresh());
  assert.equal(code, 2);
  assert.match(out, /no skills\/ and agents\//);
});
