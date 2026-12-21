import assert from 'node:assert/strict';
import { test } from 'node:test';
import { missing, notesOf } from '../release.ts';

const changelog =
  '# Changelog\n\n## Unreleased\n\n- Second (`@openpedd/reader` 0.2.0, `@openpedd/cli` 0.3.0): b.\n- First (`@openpedd/reader` 0.1.0): a.\n- Longer (`@openpedd/reader` 0.2.01): c.\n\n## 0.1.0\n\n- Old (`@openpedd/cli` 0.1.0).\n';

test('release: the notes of a version are the changelog lines that name it, and no other (DEC-63)', () => {
  assert.equal(notesOf(changelog, '@openpedd/reader', '0.2.0'), '- Second (`@openpedd/reader` 0.2.0, `@openpedd/cli` 0.3.0): b.');
  assert.equal(notesOf(changelog, '@openpedd/cli', '0.1.0'), '- Old (`@openpedd/cli` 0.1.0).');
  assert.equal(notesOf(changelog, '@openpedd/cli', '9.0.0'), '@openpedd/cli 9.0.0.');
});

test('release: only the versions with no tag, and no private package', () => {
  const packages = [
    { name: '@openpedd/reader', version: '0.2.0' },
    { name: '@openpedd/cli', version: '0.3.0' },
    { name: 'x', version: '1.0.0', private: true },
  ];
  assert.deepEqual(
    missing(packages, ['v0.1.0', '@openpedd/reader@0.2.0'], changelog).map((r) => r.tag),
    ['@openpedd/cli@0.3.0'],
  );
});
