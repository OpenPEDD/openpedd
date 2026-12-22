import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFiles } from '../dist/files.js';
import { mapData, readSpec, renderMap, VERSION } from '../dist/index.js';
import { blocksOf } from '../dist/map/map.js';

const REPO = fileURLToPath(new URL('../../..', import.meta.url));
const model = readSpec(readFiles(REPO));

test('mapData: the map of this repository, every part present', () => {
  const d = mapData(model, { built: '2026-01-01' });
  assert.equal(d.built, '2026-01-01');
  for (const k of [
    'stages',
    'flows',
    'trackCols',
    'changes',
    'lenses',
    'lensItems',
    'docs',
    'pieces',
    'openLayers',
    'cloud',
    'external',
    'connections',
    'readingOrder',
    'archDocs',
    'artifacts',
    'skills',
    'judgeInput',
    'gaps',
  ])
    assert.ok(k in d, k);
  // The four stages of the cycle, then the optional ones, with no number (DEC-48).
  assert.deepEqual(
    d.stages.map((s) => [s.id, s.n]),
    [
      ['specify', 1],
      ['architect', 2],
      ['design', 3],
      ['build', 4],
      ['verify', 5],
      ['publish', null],
      ['measure', null],
    ],
  );
  assert.deepEqual(d.trackCols, ['specify', 'architect', 'design', 'build → verify']);
  assert.deepEqual(
    d.changes.map((c) => c.track),
    ['full', 'fix', 'fix --urgent', 'chore'],
  );
  assert.ok(d.docs.every((x) => x.path.startsWith('spec/') && !x.path.startsWith('spec/history')));
  assert.ok(d.skills.some((s) => s.prompt === 'skills/specify-interview/SKILL.md'));
});

test('blocksOf: a document cut at its headings, its prose, tables and diagrams in the order written', () => {
  const b = blocksOf('---\ntitle: x\n---\n\n# A\n\nIntro.\n\n## B [#b]\n\n| H | I |\n|---|---|\n| 1 | 2 |\n\nAfter.\n\n```\na ──▶ b\n```\n');
  assert.deepEqual(
    b.map((x) => [x.level, x.heading, x.anchor]),
    [
      [1, 'A', 'a'],
      [2, 'B', 'b'],
    ],
  );
  assert.deepEqual(b[0].pieces, [{ text: 'Intro.' }]);
  assert.deepEqual(b[1].pieces, [{ table: { header: ['H', 'I'], rows: [['1', '2']] } }, { text: 'After.' }, { diagram: 'a ──▶ b' }]);
});

test('mapData: each skill card has its stage steps and the documents it follows, shown whole', () => {
  const d = mapData(model, { built: 'x' });
  const build = d.stages.find((s) => s.id === 'build')!;
  assert.ok(build.steps.length > 5 && build.steps[0].startsWith('**Runs where the workspace says**'));
  const interview = d.skills.find((s) => s.name === '/specify-interview')!;
  assert.equal(interview.follows[0], 'spec/foundations/architecture/definition.md', 'its own row links first');
  const byPath = new Map(d.docs.map((x) => [x.path, x]));
  for (const s of d.skills) for (const p of s.follows) assert.ok(byPath.get(p)?.blocks?.length, p);
  assert.ok(
    d.docs.filter((x) => x.layer === 'modules').every((x) => !('blocks' in x)),
    'module PRDs are not inlined',
  );
});

test('mapData: the same files give the same JSON, whatever order they come in', () => {
  const files = readFiles(REPO);
  const reversed = new Map([...files].reverse());
  assert.equal(JSON.stringify(mapData(readSpec(reversed), { built: 'x' })), JSON.stringify(mapData(model, { built: 'x' })));
});

test('mapData: a missing document the map needs is named', () => {
  assert.throws(() => mapData(readSpec({ 'spec/a.md': '' })), /spec\/modules\/cycle\/prd.md/);
});

test('renderMap: the page with its data inlined, no raw "<" inside it', () => {
  const data = mapData(model, { built: '2026-01-01' });
  const html = renderMap(model, { data });
  const inlined = html.match(/const D=(\{.*?\});\n/s)?.[1];
  assert.ok(inlined, 'data is inlined');
  assert.ok(!inlined.includes('<'));
  assert.deepEqual(JSON.parse(inlined), data);
});

test('the bin writes the same JSON as mapData', () => {
  const out = execFileSync(
    process.execPath,
    [fileURLToPath(new URL('../bin/openpedd-reader.mjs', import.meta.url)), 'map', REPO, '--built', '2026-01-01'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  assert.equal(out, JSON.stringify(mapData(model, { built: '2026-01-01' })));
});

test('VERSION is the package version', () => {
  assert.equal(VERSION, JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
});
