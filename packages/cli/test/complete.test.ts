// `complete`, what an item asks for and nobody answered, and `pedd compare` (DEC-76).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSpec } from '@openpedd/reader';
import { runChecks } from '../dist/checks/index.js';
import { main } from '../dist/cli.js';
import { repo } from './helpers.ts';

const fm = (t: string, more = '') => `---\ntitle: ${t}\ndescription: ${t}\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-22"\n${more}---\n\n`;
const said = (files: Record<string, string>, more = {}) => {
  const [r] = runChecks(readSpec(files), { root: '/nonexistent', only: ['complete'], ...more });
  return { fails: r.failures.map((f) => f.message), warns: r.warnings.map((f) => f.message.replace(' (DEC-76)', '')) };
};
const F = 'spec/foundations/';
const fields = (cols: string, row: string) => `## Fields\n\n| Field | Type${cols} |\n|---|---${cols ? '|---' : ''}|\n| \`name\` | text${row} |\n`;

test('a spec that answers nothing yet is asked nothing', () => {
  assert.deepEqual(said({ [`${F}domain/a.md`]: `${fm('A')}# ENT-01 · Client\n\n${fields('', '')}` }), { fails: [], warns: [] });
});

test('entities: once one has examples or says what is personal, the others are asked', () => {
  const r = said({
    [`${F}domain/a.md`]: `${fm('A')}# ENT-01 · Client\n\n${fields(' | Personal', ' | yes')}\n## Examples\n\nAna.\n`,
    [`${F}domain/b.md`]: `${fm('B')}# ENT-02 · Order\n\n${fields('', '')}`,
    [`${F}domain/c.md`]: `${fm('C')}# ENT-03 · Box\n\n${fields(' | Personal', ' | ')}`,
  });
  assert.deepEqual(r.warns, [
    'entities with no real example, which the client confirms by reading: Order, Box',
    'fields that do not say whether they are personal: Order, Box · name',
  ]);
});

test('brand, requirements and glossary', () => {
  const r = said(
    {
      [`${F}brand/README.md`]: `${fm('Brand')}Its name is Acme. The logo is pending. Colors: red.\n`,
      [`${F}quality.md`]: `${fm('Q')}| NFR | The system shall | Measured by | Confirmed by |\n|---|---|---|---|\n| \`NFR-SYS-01\` | Answer fast | A test | Ana |\n| \`NFR-SYS-02\` | Answer in 2 s | — | — |\n| \`NFR-SYS-03\` | Meet WCAG AA | axe | Ana |\n`,
      [`${F}glossary.md`]: `${fm('G')}| Name | Is | es |\n|---|---|---|\n| Order | x | Pedido |\n| Request | y | pedido |\n| order | z | pedido |\n`,
    },
    { locales: ['en', 'es'] },
  );
  assert.deepEqual(r.warns, [
    'the brand does not say, not even as `pending`: its type, its tone',
    'requirements that do not say how they are measured: NFR-SYS-02',
    'requirements with no number: NFR-SYS-01',
    'defaults nobody confirmed: NFR-SYS-02',
    '“pedido” (es) is the label of Order, Request, order: say whether they are one thing',
  ]);
});

test('an entity with two owners and Notes in an approved PRD fail; a draft keeps its Notes', () => {
  const prd = (status: string) => `${fm('P', `status: ${status}\n`)}# P\n\n## Notes\n\nAna said so.\n`;
  const files = (status: string) => ({
    'spec/modules/README.md': `${fm('M')}| Module | Entities |\n|---|---|\n| Sales | ENT-01 |\n| Stock | ENT-01 |\n`,
    'spec/modules/sales/prd.md': prd(status),
  });
  assert.equal(said(files('draft')).fails.length, 1);
  const { fails } = said(files('specified'));
  assert.match(fails[0], /ENT-01 is owned by Sales, Stock/);
  assert.match(fails[1], /still has `## Notes`/);
});

test('rules and actions no test names, once a test names one', () => {
  const files = { [`${F}rules/r.md`]: `${fm('R')}## RULE-01 · One [#rule-01]\n\nA.\n\n## RULE-02 · Two [#rule-02]\n\nB.\n` };
  assert.deepEqual(said(files, { tests: ['nothing'] }).warns, []);
  assert.deepEqual(said(files, { tests: ["test('RULE-01: one')"] }).warns, ['rules no test names: RULE-02']);
});

test('pedd compare says what differs by item, and never fails', async () => {
  const { work } = repo({
    'workspace.yaml': 'project: t\n',
    'spec/foundations/architecture/permissions.md': `${fm('Roles & Permissions')}## Matrix\n\n| Action | Owner |\n|---|---|\n| \`order.edit\` | \`yes\` |\n`,
    'src/a.ts': "can('order.pay');",
    'src/a.test.ts': "can('order.edit');",
  });
  const run = async (...args: string[]) => {
    const out: string[] = [];
    const code = await main(['compare', ...args], { cwd: work, out: (s) => out.push(s), err: (s) => out.push(s) });
    return { code, out: out.join('\n') };
  };
  const r = await run();
  assert.equal(r.code, 0);
  assert.match(r.out, /Permissions · .*2 of 2 differ/);
  assert.match(r.out, /order\.pay · src\/a\.ts/);
  assert.match(r.out, /Goal · nothing read alone\n {2}A person: the client/);
  assert.doesNotMatch((await run('--item', 'permissions')).out, /Goal/);
  assert.equal((await run('--item', 'nothing')).code, 2);
  assert.equal(JSON.parse((await run('--json', '--item', 'permissions')).out).compared.length, 2);
});
