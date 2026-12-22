import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  code,
  frontmatter,
  headings,
  parseFrontmatter,
  prose,
  readDoc,
  section,
  sectionTables,
  splitRow,
  tables,
  tableWith,
} from '../dist/markdown.js';

const doc = `---
title: "DEC-26 · One reader"
version: "1.0"
status: draft | live          # spec/modules/ only
agreed:
  by: Ana
  at: "2026-11-20T10:00"
prds:
  - spec/modules/a/prd.md
  - spec/modules/b/prd.md
tags: [one, two]
---

# Title

## The file [#the-file]

| Field | Holds |
|---|---|
| \`status\` | draft |

\`\`\`
| not | a |
|---|---|
\`\`\`

### Inside

Text.

## Next
`;

test('frontmatter: flat strings lose quotes and comments; blocks become objects and lists', () => {
  const fm = frontmatter(doc);
  assert.equal(fm.title, 'DEC-26 · One reader');
  assert.equal(fm.version, '1.0');
  assert.equal(fm.status, 'draft | live');
  assert.deepEqual(fm.agreed, { by: 'Ana', at: '2026-11-20T10:00' });
  assert.deepEqual(fm.prds, ['spec/modules/a/prd.md', 'spec/modules/b/prd.md']);
  assert.deepEqual(fm.tags, ['one', 'two']);
  assert.deepEqual(frontmatter('no frontmatter'), {});
});

// section reads lines, as scripts/view.ts always did: a heading inside a code block still ends a section.
test('section: the body under a heading, its explicit anchor ignored, up to the next of its level', () => {
  const s = section(doc, 'The file')!;
  assert.match(s, /^\| Field/);
  assert.match(s, /### Inside/);
  assert.doesNotMatch(s, /## Next/);
  assert.equal(section(doc, 'Missing'), null);
});

test('headings: outside code, with the explicit anchor or the slug', () => {
  const h = headings(doc);
  assert.deepEqual(
    h.map((x) => [x.level, x.text, x.anchor]),
    [
      [1, 'Title', 'title'],
      [2, 'The file', 'the-file'],
      [3, 'Inside', 'inside'],
      [2, 'Next', 'next'],
    ],
  );
});

test('tables: code blocks skipped; tableWith finds by columns', () => {
  const t = tables(doc);
  assert.equal(t.length, 1);
  assert.deepEqual(t[0], { header: ['Field', 'Holds'], rows: [['`status`', 'draft']] });
  assert.deepEqual(tableWith(doc, 'Field', 'Holds'), t[0]);
  assert.equal(tableWith(doc, 'Nope'), undefined);
});

test('prose and code', () => {
  assert.equal(prose('a\n| x |\nb'), 'a\nb');
  assert.deepEqual(code('`a` and `b c`'), ['a', 'b c']);
});

test('headings: one inside a code block is not a heading', () => {
  assert.deepEqual(
    headings('```\n# no\n```\n# yes').map((h) => h.text),
    ['yes'],
  );
});

test('parseFrontmatter: a quoted value keeps a # inside it; a frontmatter not on line 1 is reported', () => {
  assert.deepEqual(parseFrontmatter('---\ntitle: "A # B" # comment\n---\n'), { present: true, data: { title: 'A # B' }, problems: [] });
  assert.deepEqual(parseFrontmatter('\n---\na: 1\n---\n').problems, [{ line: 2, message: 'the frontmatter must open with `---` on the first line' }]);
  assert.deepEqual(parseFrontmatter('---\nx:\n  - a\n  b: c\n---\n').problems, [{ line: 4, message: '`x` mixes a list and `key: value` lines' }]);
  assert.deepEqual(parseFrontmatter('---\n  orphan: 1\n---\n').problems, [
    { line: 2, message: 'an indented line with no key above it to belong to: `orphan: 1`' },
  ]);
  assert.equal(parseFrontmatter('# none').present, false);
});

test('splitRow: an escaped pipe stays in its cell', () => {
  assert.deepEqual(splitRow('| a \\| b | c |'), ['a | b', 'c']);
  assert.deepEqual(tables('| X | Y |\n|---|---|\n| `a \\| b` | c |')[0].rows, [['`a | b`', 'c']]);
});

test('section: a `#` line inside a code block does not end it', () => {
  const md = '## Setup\n\n```bash\n# install first\npnpm install\n```\n\nThen run it.\n\n## Next\n';
  assert.equal(section(md, 'Setup'), '```bash\n# install first\npnpm install\n```\n\nThen run it.');
});

test('readDoc: each table under its heading with the line of each row; sectionTables: every table inside a section', () => {
  const md =
    '---\ntitle: A\n---\n\n## Screens\n\n| Screen | Module |\n|---|---|\n| Stock | stock |\n\n### Detail\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n```\n| not | a table |\n|---|---|\n```\n\n## Landing\n';
  const doc = readDoc('a.md', md);
  assert.deepEqual(
    doc.headings.map((h) => [h.level, h.text, h.line]),
    [
      [2, 'Screens', 5],
      [3, 'Detail', 11],
      [2, 'Landing', 22],
    ],
  );
  assert.equal(doc.tables.length, 2);
  assert.deepEqual(doc.tables[0].rows, [{ cells: ['Stock', 'stock'], line: 9 }]);
  assert.equal(doc.tables[1].section?.text, 'Detail');
  assert.equal(sectionTables(doc, doc.headings[0]).length, 2);
  assert.equal(sectionTables(doc, doc.headings[2]).length, 0);
});
