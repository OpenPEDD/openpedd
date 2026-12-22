import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ITEMS, readItems, readSpec } from '../dist/index.js';

const PAGES = new URL('../../../spec/foundations/architecture/items/', import.meta.url);

test('ITEMS: the 19 items and 2 records, each needing only what opens before it (DEC-57, DEC-59)', () => {
  assert.equal(ITEMS.filter((i) => !i.record).length, 19);
  assert.equal(ITEMS.filter((i) => i.record).length, 2);
  ITEMS.forEach((i, n) => {
    for (const k of i.needs) assert.ok(ITEMS.findIndex((x) => x.key === k) < n && ITEMS.some((x) => x.key === k), `${i.key} needs ${k}`);
  });
});

test('ITEMS says what each page says: its name, and what it needs first (ARCH-24)', () => {
  assert.deepEqual(readdirSync(PAGES).sort(), ITEMS.map((i) => `${i.key}.md`).sort());
  for (const i of ITEMS) {
    const page = readFileSync(new URL(`${i.key}.md`, PAGES), 'utf8');
    assert.match(page, new RegExp(`^title: ${i.name}$`, 'm'));
    const row = page.match(/^\| \*\*Needs first\*\* \| (.*) \|$/m)![1];
    assert.deepEqual([...row.matchAll(/\]\(([\w-]+)\.md\)/g)].map((m) => m[1]).sort(), [...i.needs].sort(), i.key);
  }
});

const of = (files: Record<string, string>, inCode: string[] = []) =>
  Object.fromEntries(readItems(readSpec(files), { inCode }).map((i) => [i.key, i.written]));

test('readItems: an empty spec has nothing written; what the spec cannot tell is null', () => {
  const r = of({ 'spec/README.md': '# Spec\n' });
  assert.equal(
    Object.values(r).some((x) => x === true),
    false,
  );
  assert.equal(r.goal, false);
  assert.equal(r['design-system'], null);
  assert.equal(r['screens-and-navigation'], null, 'no screen map: a product with no screens');
  assert.equal(of({}, ['permissions']).permissions, null, 'held by the code');
});

test("readItems: the template's guides and empty tables are not written items", () => {
  const dir = new URL('../../../template/', import.meta.url);
  const files = Object.fromEntries(
    (readdirSync(dir, { recursive: true }) as string[])
      .map((p) => p.replace(/\\/g, '/'))
      .filter((p) => /^spec\/.*\.md$/.test(p))
      .map((p) => [p, readFileSync(new URL(p, dir), 'utf8')]),
  );
  assert.ok(files['spec/foundations/glossary.md']);
  assert.deepEqual(
    Object.entries(of(files))
      .filter(([, w]) => w)
      .map(([k]) => k),
    [],
  );
});

test('readItems: each item is found where it lives today', () => {
  const r = of({
    'spec/foundations/business/context.md': '# BIZ-01 · Context\n',
    'spec/foundations/roles-and-permissions.md': '---\ntitle: Roles & Permissions\n---\n\n| Action | admin |\n|---|---|\n| Pay | `yes` |\n',
    'spec/foundations/glossary.md': '| Name | Is |\n|---|---|\n| Lot | A truck |\n',
    'spec/foundations/rules/money.md': '## RULE-01 · Every payment has a receipt\n',
    'spec/foundations/domain/lot.md': '# ENT-01 · Lot\n\nA truck.\n',
    'spec/foundations/quality-standards.md': '---\ntitle: Quality Standards\n---\n\n| NFR | Quality |\n|---|---|\n| `NFR-SYS-01` | speed |\n',
    'spec/foundations/architecture/screen-map.md': '## Screens\n\n| Section | Screen | Module |\n|---|---|---|\n| Work | Lots | lots |\n',
    'spec/foundations/architecture/system.md': '# ARCH-01 · System\n',
    'spec/modules/lots/prd.md': '---\nstatus: draft\n---\n# Lots\n',
  });
  for (const k of [
    'goal',
    'roles',
    'permissions',
    'glossary',
    'rules',
    'entities',
    'general-requirements',
    'screens-and-navigation',
    'system',
    'modules',
    'prd',
  ])
    assert.equal(r[k], true, k);
  assert.equal(r.processes, false);
  assert.equal(
    of({
      'spec/foundations/roles.md':
        '---\ntitle: Roles & Permissions\n---\n\n## Permissions\n\n| Pantalla | Operaciones |\n|---|---|\n| Reportes | Lector |\n',
    }).permissions,
    true,
    'headers in another language',
  );
  assert.equal(r.brand, false);
});

test('the template and the interview list every item, in the order of ITEMS', () => {
  const read = (p: string) => readFileSync(new URL('../../../' + p, import.meta.url), 'utf8');
  const listed = [...read('template/spec/README.md').matchAll(/^\| (?:\d+|—) \| \[([^\]]+)\]\([^)]*\/items\/[\w-]+\.md\)/gm)].map((m) => m[1]);
  assert.deepEqual(
    listed,
    ITEMS.map((i) => i.name),
  );
  const table = read('skills/specify-interview/SKILL.md').split('**New product**')[1].split('**New module**')[0];
  const asked = table
    .split('\n')
    .filter((l) => /^\| [A-Z]/.test(l) && !l.startsWith('| Item '))
    .flatMap((l) =>
      l
        .split('|')[1]
        .split(',')
        .map((x) => x.trim()),
    );
  assert.deepEqual(
    [...asked].sort(),
    ITEMS.filter((i) => i.key !== 'prd')
      .map((i) => i.name)
      .sort(),
    'the PRD is asked one module at a time',
  );
  const after = (name: string) => asked.indexOf(name);
  for (const i of ITEMS)
    for (const k of i.needs) {
      const need = ITEMS.find((x) => x.key === k)!.name;
      if (i.key !== 'prd' && k !== 'prd') assert.ok(after(need) < after(i.name), `${i.name} is asked after ${need}`);
    }
});
