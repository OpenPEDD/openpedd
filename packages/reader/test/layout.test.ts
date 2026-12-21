// Where the reader's code goes, and what each part may import: markdown.ts and files.ts read text,
// model/ reads the spec from them, and views/ and map/ draw the model. An import that points the
// other way fails here.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const SRC = new URL('../src/', import.meta.url);
const importsOf = (path: string): string[] =>
  [...readFileSync(new URL(path, SRC), 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)].map((m) => m[1]);
const filesIn = (dir: string): string[] =>
  readdirSync(new URL(dir, SRC))
    .filter((f) => f.endsWith('.ts'))
    .map((f) => `${dir}${f}`);

test('model/ imports neither a view nor the map', () => {
  const wrong = filesIn('model/').flatMap((f) =>
    importsOf(f)
      .filter((i) => /^\.\.\/(views|map)\//.test(i))
      .map((i) => `${f} → ${i}`),
  );
  assert.deepEqual(wrong, []);
});

test('markdown.ts and files.ts import nothing of the model, the views or the map', () => {
  const wrong = ['markdown.ts', 'files.ts'].flatMap((f) =>
    importsOf(f)
      .filter((i) => /^\.\/(model|views|map)\//.test(i))
      .map((i) => `${f} → ${i}`),
  );
  assert.deepEqual(wrong, []);
});
