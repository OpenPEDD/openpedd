// scan-pieces against a fixture with what a real catalog has: constants in capitals, line comments
// between a docblock and its piece, stories grouped by category, a vendor folder, composing wrappers.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/scan-pieces.ts', import.meta.url));
const cwd = fileURLToPath(new URL('./fixtures/pieces/', import.meta.url));
interface Piece {
  name: string;
  doc: string;
  status: string;
  stories: number;
  metaDoc: boolean;
}
interface Report {
  catalog: Piece[];
  vendor: string[];
  noDoc: string[];
  variants: { local: string }[];
}
const run = (...a: string[]): Report => JSON.parse(execFileSync('node', [SCRIPT, ...a, '--json'], { cwd, encoding: 'utf8' }));
const list = () => run('--dirs', 'packages/ui', '--vendor', 'packages/ui/src/components/ui', '--list', '--usage', 'apps');
const piece = (r: Report, name: string) => r.catalog.find((c) => c.name === name)!;

test('constants in capitals are not pieces (18)', () => {
  const names = list().catalog.map((c) => c.name);
  assert.ok(!names.includes('LIST_SCREEN') && !names.includes('PEDD_ROLES'), names.join(', '));
});

test('a docblock is found across line comments (19)', () => {
  assert.match(piece(list(), 'EmptyState').doc, /One empty state/);
});

test('stories belong to the meta component, or to what each story renders (20, 44)', () => {
  const r = list();
  assert.equal(piece(r, 'Input').stories, 2);
  assert.equal(piece(r, 'Input').metaDoc, true);
  assert.equal(piece(r, 'Button').stories, 2, 'the two category stories that render Button, not the Input file');
  assert.equal(piece(r, 'Button').metaDoc, false);
  assert.equal(piece(r, 'EmptyState').stories, 1);
});

test('status: @stable, @experimental, and unknown without a tag; vendor apart (38, 42)', () => {
  const r = list();
  assert.equal(piece(r, 'Button').status, 'stable');
  assert.equal(piece(r, 'EmptyState').status, 'experimental');
  assert.equal(piece(r, 'Input').status, 'unknown');
  assert.equal(piece(r, 'Dialog').status, 'vendor');
  assert.deepEqual(r.vendor, ['Dialog']);
  assert.ok(!r.noDoc.includes('Dialog'), 'a vendor piece is not on the list to document');
});

test('a local component that renders the piece is not a look-alike (21)', () => {
  const r = run('--dirs', 'packages/ui', 'apps');
  const locals = r.variants.map((v) => v.local);
  assert.ok(!locals.includes('InvoicesEmptyState'), 'it renders <EmptyState>');
  assert.ok(locals.includes('ReportEmptyState'), 'it draws an empty state of its own');
});
