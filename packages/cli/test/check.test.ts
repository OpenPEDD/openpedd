import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readSpec } from '@openpedd/reader';
import { budgetOf, runChecks } from '../dist/checks/index.js';
import { main } from '../dist/cli.js';
import { repo, sh } from './helpers.ts';

const REPO = fileURLToPath(new URL('../../..', import.meta.url));
const fm = (extra = '') => `---\ntitle: t\ndescription: d\nowner: K\nversion: "1.0"\nupdated: "2026-11-22"\n${extra}---\n`;
const failures = (files: Record<string, string>, only: string) =>
  runChecks(readSpec(files), { root: '/nonexistent', only: [only] })[0].failures.map((f) => f.message);

test('status: a PRD carries its least advanced requirement (DEC-28)', () => {
  const prd = (status: string, a: string, b: string) => ({
    'spec/modules/billing/prd.md': `${fm(`status: ${status}\n`)}\n| ID | Statement | Status |\n|---|---|---|\n| \`FR-BIL-01\` | x | ${a} |\n| \`FR-BIL-02\` | y | ${b} |\n`,
  });
  assert.deepEqual(failures(prd('designed', '`designed`', '`live`'), 'status'), []);
  assert.deepEqual(failures(prd('live', '`designed`', '`live`'), 'status'), [
    'status `live`, but its least advanced requirement is `designed` (DEC-28)',
  ]);
  assert.deepEqual(failures(prd('designed', '`designed`', '`done`'), 'status'), [
    'FR-BIL-02: status `done` is not one of draft, specified, designed, building, in_review, accepted, changing, live, deprecated',
  ]);
  // Without the column, each requirement shows the PRD's status: nothing to disagree.
  assert.deepEqual(
    failures({ 'spec/modules/billing/prd.md': `${fm('status: draft\n')}\n| ID | Statement |\n|---|---|\n| FR-BIL-01 | x |\n` }, 'status'),
    [],
  );
});

test('frontmatter: a broken one fails with its line; a missing field fails; a definition keeps its own fields', () => {
  assert.deepEqual(
    failures(
      {
        'spec/a.md': '---\ntitle: "x\n---\n',
        'spec/b.md': '---\ntitle: t\n---\n',
        'spec/changes/CHG-001/definition.md': '---\nstatus: draft\n---\n',
        'spec/c.md': fm(),
      },
      'frontmatter',
    ),
    ['`title`: the double quote is not closed', 'the frontmatter lacks `description`, `owner`, `version`, `updated`'],
  );
});

test('links: a missing file or anchor fails', () => {
  assert.deepEqual(
    failures(
      { 'spec/a.md': '# A\n\n## Two [#two]\n\n[ok](b.md#bee) [ok](#two) [x](c.md) [y](b.md#nope) [web](https://x.y)\n', 'spec/b.md': '## Bee\n' },
      'links',
    ),
    ['→ c.md: file not found', '→ b.md#nope: anchor not found'],
  );
});

test('size: over budget is a warning, never a failure (DEC-49)', () => {
  const big = 'x'.repeat(4100 * 4);
  const run = (before: string | null) => runChecks(readSpec({ 'spec/decisions/DEC-01.md': big }), { only: ['size'], before: () => before })[0];
  assert.equal(run(null).failures.length, 0);
  assert.equal(run(null).warnings.length, 1);
  assert.equal(run(big).failures.length, 0);
  assert.match(run(big).warnings[0].message, /did not grow/);
  assert.equal(budgetOf('spec/changes/CHG-001/deltas/DLT-0001.md', 'spec'), 1000);
  assert.equal(budgetOf('spec/modules/a/prd.md', 'spec', { modules: 5000 }), 5000);
  // RULE-04: a folder's budget wins over its layer's; the longest folder wins.
  assert.equal(budgetOf('spec/foundations/business-map/as-is.md', 'spec'), 8000);
  assert.equal(budgetOf('spec/foundations/domain/lot.md', 'spec'), 2000);
  assert.equal(budgetOf('spec/open/questions.md', 'spec', { 'open/questions.md': 4000 }), 4000);
  assert.equal(budgetOf('spec/foundations/business-map/to-be.md', 'spec', { foundations: 3000, 'foundations/business-map/': 6000 }), 6000);
});

test('criteria: a criterion of a requirement being built fails with no test named with its ID (RULE-17)', () => {
  const prd = (status: string) => ({
    'spec/modules/jobs/prd.md': `---\ntitle: jobs\nstatus: ${status}\n---\n\n# jobs\n\n| ID | Requirement | Criteria | Status |\n|---|---|---|---|\n| \`FR-JOB-01\` | The system shall publish a post | \`AC1\` · \`AC2\` | ${status} |\n`,
  });
  const run = (status: string, tests: string[] | null) =>
    runChecks(readSpec(prd(status)), { only: ['criteria'], tests })[0].failures.map((x) => x.message);
  assert.deepEqual(run('building', ["test('FR-JOB-01.AC1: publishes', () => {})"]), ['FR-JOB-01.AC2: no test is named with it']);
  assert.deepEqual(run('specified', []), [], 'before build, a criterion needs no test yet');
  assert.deepEqual(run('building', null), [], 'without the tests, the check does not run');
});

test('screens: the screen map is crossed with the modules (ARCH-30, DEC-54)', () => {
  const prd = (status = 'draft') => `${fm(`status: ${status}\n`)}\n# x\n`;
  const map = (rows: string, landing: string) =>
    `${fm()}\n# Screen map\n\n## Screens\n\n| Section | Screen | Module | Tabs | Permission |\n|---|---|---|---|---|\n${rows}\n\n## Landing\n\n| Role | Lands on | Its day |\n|---|---|---|\n${landing}\n`;
  const spec = (rows: string, landing = '| Partner | Stock | x |') => ({
    'spec/modules/stock/prd.md': prd(),
    'spec/modules/stock/receiving.md': prd(),
    'spec/modules/stock/old.md': prd('deprecated'),
    'spec/modules/contacts/prd.md': prd(),
    'spec/modules/gone/prd.md': prd('deprecated'),
    'spec/foundations/architecture/permissions.md': `${fm()}\n| Action | Partner |\n|---|---|\n| \`stock.view\` | yes |\n`,
    'spec/foundations/architecture/screen-map.md': map(rows, landing),
  });
  const ok =
    '| Inventory | Stock | [`stock`](../../modules/stock/prd.md) | `prd` · `receiving` | `stock.view` |\n| Admin | Contacts | `contacts` | `prd` | — |';
  assert.deepEqual(failures(spec(ok), 'screens'), []);
  assert.deepEqual(
    failures(spec('| Inventory | Stock | `stock` | `prd` · `old` · `count` | `stock.edit` |\n| — | — | `ghost` | — | — |'), 'screens'),
    [
      'Stock: tab `old` is no PRD of stock that is not deprecated (RULE-54)',
      'Stock: tab `count` is no PRD of stock that is not deprecated (RULE-54)',
      'Stock: permission `stock.edit` is not in the permission matrix (ARCH-30)',
      'a row with no screen: its module ghost has no PRD in modules/ (ARCH-30)',
      'module contacts is on no screen: add its row, or one with Screen — when it has none (RULE-54)',
    ],
  );
  assert.deepEqual(failures(spec(ok, '| Partner | Tasks | x |\n| Seller | — | x |'), 'screens'), [
    'Partner lands on Tasks, which is no screen of the map (RULE-55)',
    'Seller lands nowhere (RULE-55)',
  ]);
  // A product with no map is asked nothing: it may have no screens.
  assert.deepEqual(failures({ 'spec/modules/stock/prd.md': prd() }, 'screens'), []);
});

test('pedd check passes on this repository and on the template', async () => {
  const out: string[] = [];
  const io = { out: (s: string) => out.push(s), err: (s: string) => out.push(s) };
  assert.equal(await main(['check'], { ...io, cwd: REPO }), 0, out.join('\n'));
  assert.equal(await main(['check', '--root', 'template'], { ...io, cwd: REPO }), 0, out.join('\n'));
});

test('pedd check: --against a ref that is not a commit fails instead of passing', async () => {
  const out: string[] = [];
  const io = { out: (s: string) => out.push(s), err: (s: string) => out.push(s) };
  assert.equal(await main(['check', '--against', 'no-such-ref', '--only', 'commits'], { ...io, cwd: REPO }), 2);
  assert.match(out.join('\n'), /no-such-ref is not a commit of this repository/);
});

test('pedd: an unknown flag, or a flag without its value, is a usage error', async () => {
  const out: string[] = [];
  const io = { out: (s: string) => out.push(s), err: (s: string) => out.push(s) };
  assert.equal(await main(['check', '--agains', 'main'], { ...io, cwd: REPO }), 2);
  assert.match(out.join('\n'), /Unknown option '--agains'/);
  assert.equal(await main(['check', '--against', '--json'], { ...io, cwd: REPO }), 2);
  assert.match(out.join('\n'), /argument is ambiguous/);
});

test('pedd: a command the spec names and this version does not build says why', async () => {
  const err: string[] = [];
  assert.equal(await main(['status'], { out: () => {}, err: (s: string) => err.push(s), cwd: REPO }), 3);
  assert.match(err[0], /pedd status is not built yet/);
});

test('pedd branch check from the command line, on a clone', async () => {
  const r = repo({ 'spec/history/history.jsonl': '' });
  const out: string[] = [];
  const io = { out: (s: string) => out.push(s), err: (s: string) => out.push(s), cwd: r.work };
  assert.equal(await main(['branch', 'request', 'Job', 'posts'], io), 0, out.join('\n'));
  assert.equal(out[0], 'feat/job-posts');
  sh(r.work, 'checkout', '--quiet', 'feat/job-posts');
  assert.equal(await main(['branch', 'check', '--head', 'feat/job-posts', '--target', 'dev'], io), 0, out.join('\n'));
  assert.equal(await main(['branch', 'check', '--head', 'feat/job-posts', '--target', 'main'], io), 1);
});

test('locked: a test locked red fails once it changes or goes; pedd lock locks each test naming a criterion (DEC-50)', async () => {
  const { lockTests, hashOf } = await import('../dist/checks/index.js');
  const spec = readSpec({
    'spec/modules/jobs/prd.md': `---\ntitle: jobs\nstatus: building\n---\n\n| ID | Requirement | Criteria | Status |\n|---|---|---|---|\n| \`FR-JOB-01\` | x | \`AC1\` | building |\n`,
  });
  const red = "test('FR-JOB-01.AC1: publishes', () => {})";
  const lock = lockTests(
    spec,
    [
      { path: 'test/jobs.test.ts', text: red },
      { path: 'test/util.test.ts', text: "test('pads', () => {})" },
    ],
    null,
  );
  assert.deepEqual(lock.added, ['test/jobs.test.ts'], "a test file that names no criterion is the code session's own");
  assert.equal(lock.text, `${hashOf(red)}  test/jobs.test.ts\n`);
  const run = (now: string | null) =>
    runChecks(spec, { only: ['locked'], locked: [{ path: 'test/jobs.test.ts', hash: hashOf(red), now }] })[0].failures.map((x) => x.message);
  assert.deepEqual(run(hashOf(red.replace(/\n/g, '\r\n'))), [], 'the same test checked out on Windows');
  assert.match(run(hashOf(`${red}\n// weaker`))[0], /changed after it was locked red/);
  assert.match(run(null)[0], /gone/);
  const again = lockTests(spec, [{ path: 'test/jobs.test.ts', text: `${red}\n` }], [{ path: 'test/jobs.test.ts', hash: hashOf(red), now: null }]);
  assert.deepEqual(again.changed, ['test/jobs.test.ts']);
});

test('diagrams: a flow naming something asynchronous with no sequence is a warning, never a failure (DEC-50)', () => {
  const prd = (extra: string) =>
    readSpec({
      'spec/modules/pay/prd.md': `---\ntitle: pay\n---\n\n## Flows\n\n### F1 · Pay\n\n| Step | Role | Does |\n|---|---|---|\n| 1 | Client | Pays; the payment provider answers by webhook |\n${extra}\n### F2 · See the receipt\n\n| Step | Role | Does |\n|---|---|---|\n| 1 | Client | Opens it |\n`,
    });
  const [r] = runChecks(prd(''), { only: ['diagrams'] });
  assert.deepEqual(r.failures, []);
  assert.deepEqual(
    r.warnings.map((w) => w.message),
    ['F1 · Pay names "payment provider" and has no #### Sequence: architect can draw one with you (ARCH-24)'],
  );
  assert.deepEqual(runChecks(prd('\n#### Sequence\n\n```mermaid\nsequenceDiagram\n  A->>B: pay\n```\n'), { only: ['diagrams'] })[0].warnings, []);
});

test('team: each person holds one or more roles of ENT-24, and one email is one person', () => {
  const team = (t: unknown) => runChecks(readSpec({}), { root: '/nonexistent', only: ['team'], team: t })[0].failures.map((f) => f.message);
  assert.deepEqual(team(null), [], 'no team is a team of nobody');
  assert.deepEqual(team({ kevinchenar: { email: 'kevin@studio.test', roles: ['product-engineer', 'product-designer'] } }), []);
  const bad = team({
    kevinchenar: { email: 'kevin@studio.test', roles: ['ux-ninja'] },
    figueroaignacio: { email: 'kevin@studio.test', roles: [] },
  });
  assert.equal(bad.length, 3, bad.join('\n'));
  assert.match(bad[0], /"ux-ninja" is not a role/);
  assert.match(bad[1], /holds no role/);
  assert.match(bad[2], /one email is one person/);
});

test('commits: each commit the change adds, merges aside, has a typed title (ARCH-06, DEC-55)', async () => {
  const { isCommitTitle } = await import('../dist/checks/index.js');
  for (const ok of [
    'feat(automations): 1.1 triggers',
    'spec(cycle): a change may chain on another',
    'fix: the date',
    'chore(cli)!: drop the stage branches',
    'CHG-061 · request: branching-cleanup',
  ])
    assert.equal(isCommitTitle(ok), true, ok);
  for (const bad of ['The screen map comes before the PRDs', 'feature(x): y', 'feat(x):y', 'feat (x): y', 'CHG-61 · request: x', 'WIP'])
    assert.equal(isCommitTitle(bad), false, bad);
  const [r] = runChecks(readSpec({}), {
    only: ['commits'],
    commits: [
      { sha: 'a1b2c3d', title: 'feat(x): y' },
      { sha: 'e4f5a6b', title: 'wip' },
    ],
  });
  assert.deepEqual(r.failures, [], 'a new practice enters as a warning');
  assert.deepEqual(
    r.warnings.map((f) => f.path),
    ['e4f5a6b'],
  );
  assert.match(r.warnings[0].message, /"wip": a title is <type>\(<module or area>\): <what changed>/);
  assert.deepEqual(runChecks(readSpec({}), { only: ['commits'] })[0].warnings, [], 'nothing to read, nothing to warn of');
});

test("pedd check --against: the commits since the base are checked; merges and the base's own are not", async () => {
  const r = repo({ 'spec/history/history.jsonl': '' });
  sh(r.work, 'checkout', '--quiet', '-B', 'feat/x', 'origin/dev');
  sh(r.work, 'commit', '--quiet', '--allow-empty', '-m', 'feat(x): typed');
  sh(r.work, 'commit', '--quiet', '--allow-empty', '-m', 'untyped');
  const out: string[] = [];
  const io = { out: (s: string) => out.push(s), err: (s: string) => out.push(s), cwd: r.work };
  assert.equal(await main(['check', '--only', 'commits', '--against', 'origin/dev'], io), 0, 'a warning does not fail the PR');
  assert.equal(out.filter((l) => l.includes('"untyped"')).length, 1, out.join('\n'));
  assert.ok(!out.some((l) => l.includes('"init"')), "the base's commits are not the change's");
  out.length = 0;
  assert.equal(await main(['check', '--only', 'commits'], io), 0, 'against HEAD: no commits to check');
});

test('items: what others already use and nobody wrote is a warning, never a failure (ARCH-24)', () => {
  const run = (files: Record<string, string>, inCode: string[] = []) => runChecks(readSpec(files), { only: ['items'], inCode })[0];
  assert.deepEqual(run({}).warnings, [], 'nothing started, nothing to warn of');
  const files = {
    'spec/foundations/domain/lot.md': '# ENT-01 · Lot\n\nA truck.\n',
    'spec/foundations/business/context.md': '# BIZ-01 · Context\n',
    'spec/modules/lots/prd.md': `${fm('status: draft\n')}# Lots\n`,
  };
  const r = run(files);
  assert.deepEqual(r.failures, []);
  const at = (path: string) => r.warnings.find((w) => w.path === path)?.message;
  assert.equal(at('spec/foundations/glossary.md'), 'Glossary is not found, and Entities needs it first (ARCH-24)');
  assert.equal(at('spec/foundations/rules/'), 'Rules is not found, and Entities, PRD need it first (ARCH-24)');
  assert.equal(
    r.warnings.some((w) => /^(Goal|Brand|Initial Assessment|Screens and Navigation) /.test(w.message)),
    false,
    'written, unused, a record, or unknown',
  );
  assert.ok(r.warnings.some((w) => w.message.startsWith('Permissions ')));
  assert.equal(
    run(files, ['permissions']).warnings.some((w) => w.message.startsWith('Permissions ')),
    false,
    'the code holds it',
  );
});

test('business: a contradiction fails, what is missing warns, a project from before is asked for nothing (DEC-58)', () => {
  const run = (name: string, responsible: string) =>
    runChecks(
      readSpec({
        [`spec/foundations/business-map/${name}.md`]: `${fm()}## Processes\n\n| PRC | Process | Responsible | Roles |\n|---|---|---|---|\n| PRC-01 | Sell | ${responsible} | Seller · Keeper |\n`,
      }),
      { only: ['business'] },
    )[0];
  assert.deepEqual(run('processes', 'Seller').failures, []);
  assert.match(
    run('processes', 'Seller')
      .warnings.map((w) => w.message)
      .join(),
    /the result it leaves/,
  );
  assert.match(run('processes', 'Seller · Keeper').failures[0].message, /2 responsible roles/);
  const old = run('to-be', 'Seller · Keeper');
  assert.deepEqual([...old.failures, ...old.warnings], []);
});

test('use-cases: a contradiction fails, what is missing warns, no list is asked for nothing (DEC-59)', () => {
  const flow = {
    'spec/modules/sales/prd.md': `${fm('status: draft\n')}# Sales\n\n## Flows\n\n### F1 · Sell\n\n| Step | Role | Does |\n|---|---|---|\n| 1 | Seller | Picks |\n| 2 | System | Cobra con un servicio externo |\n`,
  };
  const run = (files: Record<string, string>, only = 'use-cases') => runChecks(readSpec(files), { only: [only] })[0];
  assert.deepEqual([...run(flow).failures, ...run(flow).warnings], []);
  const r = run({
    ...flow,
    'spec/foundations/use-cases.md': `${fm()}| UC | Use case | Role | Serves | Module | Size |\n|---|---|---|---|---|---|\n| UC-01 | Sell | Seller | PRC-01 | stock | small |\n`,
  });
  assert.match(r.failures[0].message, /module stock, which does not exist \(DEC-59\)/);
  assert.match(r.warnings.map((w) => w.message).join(), /a flow the list of use cases does not name/);
  assert.match(run(flow, 'diagrams').warnings[0].message, /servicio externo/, 'a steps table in Spanish');
});

test("repeated: a PRD's permission matrix, a transition's By and a long line next to Defined in warn; their new forms do not (DEC-69)", () => {
  const long = Array.from({ length: 21 }, (_, i) => `w${i}`).join(' ');
  const files = (prd: string, trans: string, gloss: string) => ({
    'spec/modules/billing/prd.md': `${fm('status: draft\n')}# Billing\n\n${prd}`,
    'spec/foundations/domain/invoice.md': `${fm()}# ENT-01 · Invoice\n\n## Transitions\n\n${trans}`,
    'spec/foundations/glossary.md': `${fm()}# Glossary\n\n| Name | Is | Defined in |\n|---|---|---|\n${gloss}`,
  });
  const warned = (f: Record<string, string>) => runChecks(readSpec(f), { only: ['repeated'] })[0];
  const old = warned(
    files(
      '## Permissions\n\n| Action | Clerk |\n|---|---|\n| `Pay` | yes |\n',
      '| From | To | When | By |\n|---|---|---|---|\n| `open` | `paid` | Paid | Clerk |\n',
      `| Invoice | ${long} | [Invoice](domain/invoice.md) |\n| Total | ${long} | — |\n`,
    ),
  );
  assert.deepEqual(old.failures, []);
  assert.deepEqual(
    old.warnings.map((w) => `${w.path}:${w.line}`),
    ['spec/modules/billing/prd.md:13', 'spec/foundations/domain/invoice.md:14', 'spec/foundations/glossary.md:12'],
  );
  assert.match(old.warnings[2].message, /^Invoice has its own page and 21 words here/);
  const now = warned(
    files(
      '## Actions\n\n| Action |\n|---|\n| `Pay` |\n',
      '| From | To | When |\n|---|---|---|\n| `open` | `paid` | `Pay` [the total is covered] |\n',
      '| Invoice | What a company pays | [Invoice](domain/invoice.md) |\n',
    ),
  );
  assert.deepEqual(now.warnings, []);
});

test("rules: a policy with no Comes from or If broken warns, and a decision table's case with no Result (DEC-67)", () => {
  const rule = (id: string, kind: string, from: string, broken: string) =>
    `## ${id} · A rule [#x]\n\n| Field | Value |\n|---|---|\n| Kind | ${kind} |\n| Comes from | ${from} |\n| If broken | ${broken} |\n`;
  const table = '\n| Client | Amount | Result |\n|---|---|---|\n| New | Over 1,000 | Asks a manager |\n| Known | Over 1,000 | |\n';
  const r = runChecks(
    readSpec({
      'spec/foundations/rules/sales.md': `${fm()}# Sales\n\n${rule('RULE-01', 'policy', 'Law', 'stops')}\n${rule('RULE-02', 'policy', '—', '')}\n${rule('RULE-03', 'definition', '', '')}${table}\n## Not a rule\n\n| A | Result |\n|---|---|\n| x | |\n`,
    }),
    { only: ['rules'] },
  )[0];
  assert.deepEqual(r.failures, []);
  assert.deepEqual(
    r.warnings.map((w) => w.message),
    [
      'RULE-02 is a policy with no Comes from and no If broken: ask who says so, and whether it stops, warns or is allowed (DEC-67)',
      'RULE-03: the case Known · Over 1,000 has no result: ask it (DEC-67)',
    ],
  );
});

test('pedd size: the product, and only what differs from --against (DEC-59)', async () => {
  const prd = (n: number) =>
    `${fm('status: draft\n')}# Sales\n\n## Flows\n\n### F1 · Sell\n\n| Step | Role | Does |\n|---|---|---|\n${Array.from({ length: n }, (_, i) => `| ${i + 1} | Seller | Does ${i} |`).join('\n')}\n`;
  const dir = repo({ 'spec/modules/sales/prd.md': prd(8) }).work;
  const run = async (...args: string[]) => {
    const out: string[] = [];
    const code = await main(['size', ...args], { cwd: dir, out: (l) => out.push(l), err: (l) => out.push(l) });
    return [code, out.join('\n')] as [number, string];
  };
  assert.match((await run())[1], /^3 point\(s\) in 1 use case/);
  assert.match((await run('--against', 'HEAD'))[1], /^0 points/);
  writeFileSync(join(dir, 'spec/modules/sales/prd.md'), prd(9));
  assert.match((await run('--against', 'HEAD'))[1], /^1 point\(s\)/);
  assert.equal((await run('--against', 'nope'))[0], 2);
});
