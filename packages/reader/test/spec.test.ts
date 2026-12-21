import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFiles } from '../dist/files.js';
import { comparePaths, leastAdvanced, readSpec } from '../dist/index.js';

const REPO = fileURLToPath(new URL('../../..', import.meta.url));

const files = {
  'spec/modules/README.md': `| Module | Code | PRDs |
|---|---|---|
| [billing](billing/prd.md) | \`BIL\` | Pay |
| [jobs](jobs/prd.md) · [posts](jobs/posts.md) | \`JOB\` | Jobs |
`,
  'spec/modules/billing/prd.md': `---
title: billing
status: specified
---

## Requirements

| ID | Statement | Reason | Roles | Criteria | Status |
|---|---|---|---|---|---|
| \`FR-BIL-01\` | When paid, the system shall send a receipt | Proof | \`buyer\` | \`AC1\` · \`AC2\` | \`designed\` |
| \`FR-BIL-02\` | When refunded, the system shall notify | Trust | \`buyer\` | \`AC3\` | |
| \`NFR-BIL-01\` | The system shall answer in 200 ms | Speed | — | \`AC4\` | specified |
`,
  'spec/modules/jobs/prd.md': `---
title: jobs
status: draft
---

| ID | Statement | Criteria | Depends on |
|---|---|---|---|
| FR-JOB-01 | When posted, the system shall list it | \`AC1\` | \`FR-BIL-01\` |
`,
  'spec/history/history.jsonl': '{"path": "modules/jobs/prd.md", "version": "1.0", "change": "CHG-004"}\nnot json\n',
  'spec/a/x.md': '# x',
  'spec/a.md': '# a',
  'README.md': '# outside',
};

test('readSpec: documents in directory order, with frontmatter, headings and tables', () => {
  const m = readSpec(files);
  assert.deepEqual(
    m.documents.map((d) => d.path),
    ['README.md', 'spec/a/x.md', 'spec/a.md', 'spec/modules/README.md', 'spec/modules/billing/prd.md', 'spec/modules/jobs/prd.md'],
  );
  const billing = m.documents.find((d) => d.path === 'spec/modules/billing/prd.md')!;
  assert.equal(billing.frontmatter.status, 'specified');
  assert.equal(billing.tables[0].section, 'Requirements');
  assert.deepEqual(
    billing.headings.map((h) => h.anchor),
    ['requirements'],
  );
});

test('readSpec: modules with their code, PRDs and requirements; status from the column, else the PRD (DEC-28)', () => {
  const m = readSpec(files);
  assert.deepEqual(m.modules, [
    { id: 'billing', code: 'BIL', prds: ['spec/modules/billing/prd.md'] },
    { id: 'jobs', code: 'JOB', prds: ['spec/modules/jobs/prd.md'] },
  ]);
  const by = Object.fromEntries(m.requirements.map((r) => [r.id, r]));
  assert.equal(by['FR-BIL-01'].status, 'designed');
  assert.equal(by['FR-BIL-01'].statusFrom, 'column');
  assert.deepEqual(by['FR-BIL-01'].criteria, ['AC1', 'AC2']);
  assert.equal(by['FR-BIL-02'].status, 'specified');
  assert.equal(by['FR-BIL-02'].statusFrom, 'prd');
  assert.equal(by['NFR-BIL-01'].kind, 'NFR');
  assert.equal(by['NFR-BIL-01'].status, 'specified');
  assert.equal(by['FR-JOB-01'].status, 'draft');
  assert.deepEqual(by['FR-JOB-01'].depends_on, ['FR-BIL-01']);
  assert.equal(by['FR-JOB-01'].module, 'JOB');
});

test('readSpec: history lines, a broken one kept as an error', () => {
  const m = readSpec(files);
  assert.equal(m.history[0].change, 'CHG-004');
  assert.deepEqual(m.history[1], { error: 'not JSON', line: 2 });
});

test('readSpec: a Map works the same, and another spec root', () => {
  const m = readSpec(new Map(Object.entries({ 'docs/modules/x/prd.md': '---\nstatus: live\n---\n' })), { root: 'docs' });
  assert.equal(m.root, 'docs');
  assert.deepEqual(
    m.prds.map((p) => [p.module, p.status]),
    [['x', 'live']],
  );
});

test('comparePaths: a folder sorts by its name, as a directory listing does', () => {
  assert.deepEqual(['a.md', 'a/x.md', 'a-b.md', 'B.md'].sort(comparePaths), ['B.md', 'a/x.md', 'a-b.md', 'a.md']);
});

test('readSpec: this repository reads without error', () => {
  const m = readSpec(readFiles(REPO));
  assert.ok(m.documents.length > 100);
  assert.ok(m.modules.some((x) => x.id === 'cycle' && x.code === 'CYC'));
  assert.ok(m.history.length > 300);
  assert.ok(m.history.every((h) => !h.error));
});

test('readSpec: a broken frontmatter is reported with its line, not read around', () => {
  const m = readSpec({
    'spec/ok.md': '---\ntitle: ok\n---\n',
    'spec/open.md': '---\ntitle: never closed\n',
    'spec/bad.md': '---\ntitle: "unclosed\nversion 1.0\ntitle: again\n---\n',
    'spec/none.md': '# no frontmatter',
    'spec/history/history.jsonl': '{"a": 1}\n{broken\n',
  });
  assert.deepEqual(m.problems, [
    { path: 'spec/bad.md', line: 2, kind: 'frontmatter', message: '`title`: the double quote is not closed' },
    { path: 'spec/bad.md', line: 3, kind: 'frontmatter', message: 'not `key: value`: `version 1.0`' },
    { path: 'spec/bad.md', line: 4, kind: 'frontmatter', message: '`title` is set twice' },
    { path: 'spec/open.md', line: 1, kind: 'frontmatter', message: 'the frontmatter is not closed: no second `---` line' },
    { path: 'spec/history/history.jsonl', line: 2, kind: 'history', message: 'not JSON' },
  ]);
  const by = Object.fromEntries(m.documents.map((d) => [d.path, d]));
  assert.equal(by['spec/none.md'].hasFrontmatter, false);
  assert.deepEqual(by['spec/none.md'].frontmatterProblems, []);
  assert.deepEqual(by['spec/open.md'].frontmatter, {});
});

test('leastAdvanced: the PRD carries its least advanced requirement; deprecated holds nothing back', () => {
  assert.equal(leastAdvanced(['live', 'building', 'designed']), 'designed');
  assert.equal(leastAdvanced(['live', 'changing']), 'changing');
  assert.equal(leastAdvanced(['deprecated', 'live']), 'live');
  assert.equal(leastAdvanced(['deprecated']), null);
});

test('readSpec: this repository has no broken frontmatter', () => {
  assert.deepEqual(readSpec(readFiles(REPO)).problems, []);
});

test('readSpec: a file saved with Windows line ends reads like any other', () => {
  const text = '---\r\ntitle: A\r\n---\r\n\r\n# A\r\n\r\n## Rules\r\n\r\n| ID | Rule |\r\n|---|---|\r\n| RULE-01 | One place |\r\n';
  const doc = readSpec({ 'spec/a.md': text }).documents.find((d) => d.path === 'spec/a.md')!;
  assert.equal(doc.frontmatter.title, 'A');
  assert.deepEqual(
    doc.headings.map((h) => h.text),
    ['A', 'Rules'],
  );
  assert.deepEqual(doc.tables[0].rows, [['RULE-01', 'One place']]);
});
