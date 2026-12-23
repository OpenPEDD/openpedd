import assert from 'node:assert/strict';
import { test } from 'node:test';

import { headingText, slug } from '../src/markdown.ts';

/** @spec FR-VEW-09 */
test('a heading gives its words and its anchor apart, spaces and all', () => {
  assert.equal(headingText('##   The file  [#the-file]  '), 'The file');
  assert.equal(headingText('## A list [x] of things'), 'A list [x] of things');
  assert.equal(slug('The file [#other]'), 'the-file');
});

test('a very long line is read at once', () => {
  const start = performance.now();
  headingText(`# ${'[#'.repeat(50_000)}`);
  headingText(`#${' '.repeat(50_000)}x`);
  slug('[#'.repeat(50_000));
  assert.ok(performance.now() - start < 500);
});
