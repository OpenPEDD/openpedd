import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFiles } from '../dist/files.js';
import { firstView, KINDS, localizeViews, namesLocales, readSpec, renderViews, scopeView, toMermaid, viewData } from '../dist/index.js';
import type { Files } from '../dist/model/spec.js';
import type { ViewSources, ViewsData } from '../dist/views/index.js';
import type { Localizable } from '../dist/views/names.js';
import { localizeLabel } from '../dist/views/names.js';
import { product } from './views-fixture.ts';

const REPO = fileURLToPath(new URL('../../..', import.meta.url));
const build = (files: Files, sources: ViewSources = {}) => viewData(readSpec(files), sources);
const kinds = (data: ViewsData, view?: string) => data.loose.filter((l) => !view || l.view === view).map((l) => `${l.kind} ${l.id}`);

test('FR-VEW-01.AC1: the ten kinds, and nothing loose opens on context', () => {
  const d = build(product());
  assert.deepEqual(KINDS, ['stages', 'entities', 'data-model', 'states', 'activity', 'sequence', 'security', 'context', 'prd', 'glossary']);
  assert.deepEqual(Object.keys(d.views), KINDS);
  assert.equal(d.format, 1);
  assert.equal(d.product, null);
  assert.deepEqual(d.loose, [], JSON.stringify(d.loose, null, 1));
  assert.equal(firstView(d), 'context');
  for (const k of ['entities', 'states', 'security', 'context', 'prd']) assert.equal(d.views[k].empty, null, k);
});

test('FR-VEW-01.AC2: an entity citing an ID defined nowhere opens on entities, the entity marked loose', () => {
  const f = product();
  const p = 'spec/foundations/domain/job-post.md';
  f[p] = f[p].replace('published for candidates.', 'published for candidates. It also changes `FR-JOB-09`.');
  const d = build(f);
  assert.equal(firstView(d), 'entities');
  const l = d.loose.find((x) => x.kind === 'undefined-id')!;
  assert.equal(l.view, 'entities');
  assert.equal(l.id, 'ENT-01');
  assert.equal(l.says, 'Job Post');
  assert.match(l.message, /FR-JOB-09/);
  assert.equal(l.at, p);
});

test('FR-VEW-02.AC1: a PRD scoped by its path shows only its use cases, flows and transitions', () => {
  const d = build(product());
  const v = scopeView(d.views.prd, 'modules/jobs/prd.md');
  assert.ok(v.nodes.length && v.nodes.every((n) => n.group === 'spec/modules/jobs/prd.md'));
  assert.ok(v.nodes.some((n) => n.id === 'jobs:F1') && v.nodes.some((n) => n.id === 'jobs:F2'));
  assert.ok(v.nodes.some((n) => n.id === 'ENT-01:closed'));
  assert.ok(!v.nodes.some((n) => n.id.startsWith('billing:')));
  assert.deepEqual(
    v.matrix!.map((m) => m.id),
    ['spec/modules/jobs/prd.md'],
  );
  // An ID that is a node: it and what it reaches within the depth.
  const one = scopeView(d.views.entities, 'ENT-02', 1);
  assert.deepEqual(one.nodes.map((n) => n.id).sort(), ['ENT-01', 'ENT-02', 'module:billing']);
  assert.equal(scopeView(d.views.entities, 'ENT-99').scope!.found, false);
});

test('FR-VEW-03.AC1: every node and edge names the file and line it came from', () => {
  const files = product();
  const d = build(files);
  for (const [k, v] of Object.entries(d.views))
    for (const x of [...v.nodes, ...v.edges]) {
      // A stage's piece not written yet names where it goes instead (FR-VEW-25).
      if (k === 'stages' && !x.at) {
        assert.ok(x.where && !((x.where as string).split('#')[0] in files), `stages: ${JSON.stringify(x)}`);
        continue;
      }
      assert.ok(x.at && Number.isInteger(x.line) && x.line! >= 1, `${k}: ${JSON.stringify(x)}`);
      const file = x.at.split('#')[0];
      assert.ok(file in files, `${k}: ${file}`);
      assert.ok(x.line! <= files[file].split('\n').length, `${k}: ${file}:${x.line}`);
    }
});

test('FR-VEW-04.AC1: a new entity file is a new node, no other file edited', () => {
  const f = product();
  const before = build(f).views.entities;
  f['spec/foundations/domain/tag.md'] =
    '---\ntitle: x\n---\n# ENT-03 · Tag\n\nA word on a post.\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| `name` | text | The word |\n';
  const after = build(f).views.entities;
  assert.ok(after.nodes.some((n) => n.id === 'ENT-03' && n.label === 'Tag'));
  for (const n of before.nodes)
    assert.deepEqual(
      after.nodes.find((x) => x.id === n.id),
      n,
    );
});

test('FR-VEW-05: a node is its item as written, its ID next to it, its file at its anchor', () => {
  const d = build(product());
  const e = d.views.entities.nodes.find((n) => n.id === 'ENT-01')!;
  assert.equal(e.label, 'Job Post');
  assert.equal(e.what, 'A role a company wants to fill, published for candidates.');
  assert.equal(e.at, 'spec/foundations/domain/job-post.md');
  assert.deepEqual(
    (e.fields as { name: string }[]).map((x) => x.name),
    ['title', 'invoices'],
  );
  const r = d.views.prd.nodes.find((n) => n.id === 'FR-JOB-01')!;
  assert.equal(r.at, 'spec/modules/jobs/prd.md#requirements');
  const sec = d.views.security.nodes.find((n) => n.id === 'SEC-01')!;
  assert.equal(sec.at, 'spec/foundations/security/README.md#sec-01-a-company-sees-only-its-own-posts');
});

test('FR-VEW-06.AC1: a view with no source is empty and names what fills it', () => {
  const d = build(product());
  assert.match(d.views.activity.empty!.artifact, /business process/);
  assert.match(d.views.activity.empty!.fill, /\/specify --business/);
  assert.match(d.views.sequence.empty!.fill, /#### Sequence/);
  assert.deepEqual(d.views.activity.nodes, []);
  assert.deepEqual(d.views.sequence.nodes, []);
});

test('FR-VEW-08.AC1: an entity with states, as a stateDiagram-v2 in a mermaid block', () => {
  const d = build(product());
  const text = toMermaid(scopeView(d.views.states, 'ENT-01'), 'states');
  assert.match(text, /^```mermaid\nstateDiagram-v2\n/);
  assert.match(text, /\[\*\] --> n_ENT_01_draft/);
  assert.match(text, /n_ENT_01_draft --> n_ENT_01_published : The company publishes it · by company/);
  assert.match(toMermaid(d.views.entities, 'entities'), /erDiagram[\s\S]*n_ENT_01 \|\|--o\{ n_ENT_02 : "invoices \[\]"/);
  assert.match(toMermaid(d.views.security, 'security'), /\*\*Who does what\*\*\n\n\| \| company \| candidate \|/);
  assert.match(toMermaid(d.views.activity, 'activity'), /empty/);
});

test('NFR-VEW-01.AC1: the same files give the same views.json, in any order', () => {
  const f = product();
  const a = JSON.stringify(build(f));
  const b = JSON.stringify(build(Object.fromEntries(Object.entries(f).reverse())));
  assert.equal(a, b);
  assert.doesNotMatch(a, /20\d\d-\d\d-\d\dT/);
});

test('NFR-VEW-02.AC1: 500 documents build in under 5 seconds, and the page needs no network', () => {
  const f = product();
  for (let i = 1; i <= 120; i++)
    f[`spec/foundations/domain/e${i}.md`] =
      `---\ntitle: E${i}\n---\n# ENT-${100 + i} · Thing ${i}\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| \`next\` | ENT-${101 + (i % 120)} | The next |\n`;
  for (let i = 1; i <= 120; i++)
    f[`spec/decisions/DEC-${100 + i}-d.md`] =
      `# DEC-${100 + i} · Decision ${i}\n\n**Date:** 2026-11-22\n\nChanges \`ENT-${100 + i}\` and \`FR-M${i % 9}A-01\`.\n`;
  for (let i = 1; i <= 260; i++)
    f[`spec/modules/m${i}/prd.md`] =
      `---\ntitle: m${i}\n---\n### F1 · Go\n\n| Step | Role | Does |\n|---|---|---|\n| 1 | company | Goes |\n\n| ID | Requirement | Reason | Roles | Criteria | Flows | Status |\n|---|---|---|---|---|---|---|\n| \`FR-M${i}A-01\` | It goes \`ENT-${100 + (i % 120) + 1}\` | x | company | \`AC1\` | F1 | \`draft\` |\n`;
  assert.ok(Object.keys(f).filter((p) => p.endsWith('.md')).length >= 500);
  const t = Date.now();
  const d = build(f);
  assert.ok(Date.now() - t < 5000, `${Date.now() - t} ms`);
  const html = renderViews(d);
  assert.doesNotMatch(html, /<(?:script|link|img)[^>]+(?:src|href)=["']?https?:/i);
  assert.match(html, /function mountViews\(/);
  assert.match(html, /function scopeView\(/);
  assert.ok(html.includes('"format":1'));
});

test('renderViews: options inlined, a </script> in the spec cannot close the page script', () => {
  const f = product();
  f['spec/decisions/DEC-01-posts-expire.md'] = f['spec/decisions/DEC-01-posts-expire.md'].replace(
    '# DEC-01 · Posts close when filled',
    '# DEC-01 · Posts close </script><b>x</b>',
  );
  const html = renderViews(build(f), { open: { kind: 'prd', id: 'modules/jobs/prd.md', depth: 2 }, sourceBase: 'https://example.com/blob/main/' });
  assert.ok(!html.includes('close </script>'));
  assert.ok(html.includes('"sourceBase":"https://example.com/blob/main/"'));
  assert.ok(html.includes('"kind":"prd"'));
});

test('decisions: what is loose about them, though their view is gone (DEC-47)', () => {
  const f = product();
  f['spec/decisions/DEC-02-x.md'] =
    '# DEC-02 · Posts close after 30 days\n\n**Supersedes:** `DEC-01` · **Date:** 2026-11-23\n\nChanges `FR-JOB-02`.\n';
  f['spec/decisions/DEC-03-y.md'] = '# DEC-03 · A name\n\n**Supersedes:** `DEC-04` · **Date:** 2026-11-23\n\nOnly prose.\n';
  f['spec/decisions/DEC-04-z.md'] = '# DEC-04 · Another\n\n**Supersedes:** `DEC-03` · **Date:** 2026-11-23\n\nSee [jobs](../modules/jobs/prd.md).\n';
  f['spec/decisions/ADR-01-w.md'] =
    '# ADR-01 · Postgres\n\n**Status:** accepted · **Supersedes:** `ENT-02` · **Date:** 2026-11-23\n\nFor `ENT-01`.\n';
  const d = build(f);
  assert.equal(d.views.decisions, undefined);
  assert.deepEqual(
    kinds(d, 'decisions').sort(),
    ['cites-nothing DEC-03', 'supersedes-loop DEC-03', 'supersedes-loop DEC-04', 'supersedes-unknown ADR-01'].sort(),
  );
});

test('entities and states: a relation, the modules that use it, and what is loose', () => {
  const f = product();
  f['spec/foundations/domain/tag.md'] = '# ENT-03 · Tag\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| `name` | text | x |\n';
  f['spec/foundations/domain/job-post.md'] += '| `archived` | `gone` | Never | admin |\n';
  const d = build(f);
  assert.ok(d.views.entities.edges.some((e) => e.from === 'ENT-01' && e.to === 'ENT-02' && e.label === 'invoices []'));
  assert.ok(d.views.entities.edges.some((e) => e.from === 'module:jobs' && e.to === 'ENT-01' && e.type === 'used by'));
  assert.ok(d.views.entities.edges.some((e) => e.from === 'module:billing' && e.to === 'ENT-02'));
  assert.deepEqual(kinds(d, 'entities'), ['not-cited ENT-03']);
  assert.deepEqual(kinds(d, 'states'), ['missing-end ENT-01']);
  assert.equal(d.views.states.nodes.find((n) => n.id === 'ENT-01:draft')!.status, 'initial');
});

test('prd: what a PRD leaves loose', () => {
  const f = product();
  f['spec/modules/jobs/prd.md'] = f['spec/modules/jobs/prd.md']
    .replace('| `AC1` | F2 | `draft` |', '| | | `draft` |')
    .replace('| `ENT-01` | `published` | `closed` | F2 |', '| `ENT-01` | `closed` | `draft` | F2 |')
    .replace('| Publish a post | yes | no |\n\n## States', '| Publish a post | yes | no |\n| Delete a post | yes | no |\n\n## States')
    .replace('| Action | company | candidate |\n|---|---|---|\n| Publish', '| Action | company | admin |\n|---|---|---|\n| Publish')
    .replace('| F1.1 |', '| F1.7 |')
    .replace('| `FR-JOB-02.AC1` | A published post | It is filled | It is closed |\n', '');
  const d = build(f);
  assert.deepEqual(
    kinds(d, 'prd').sort(),
    [
      'missing-end Alternate · A draft saved',
      'no-criterion FR-JOB-02',
      'no-flow FR-JOB-02',
      'unknown-action spec/modules/jobs/prd.md',
      'unknown-role spec/modules/jobs/prd.md',
      'unknown-transition ENT-01',
    ].sort(),
  );
});

test('prd: a PRD names its actions, and who may do each is drawn from Roles & Permissions (DEC-69)', () => {
  const f = product();
  f['spec/modules/jobs/prd.md'] = f['spec/modules/jobs/prd.md'].replace(
    '## Permissions\n\n| Action | company | candidate |\n|---|---|---|\n| Publish a post | yes | no |\n',
    '## Actions\n\n| Action |\n|---|\n| Publish a post |\n| Fly |\n',
  );
  const d = build(f);
  const m = d.views.prd.matrix!.find((x) => x.id === 'spec/modules/jobs/prd.md')!;
  assert.deepEqual(m.rows, ['Publish a post', 'Fly']);
  assert.deepEqual(m.cols, ['company', 'candidate']);
  assert.deepEqual(m.cells, [
    ['yes', 'no'],
    ['', ''],
  ]);
  assert.deepEqual(
    kinds(d, 'prd').filter((k) => k.startsWith('unknown')),
    ['unknown-action spec/modules/jobs/prd.md'],
  );
});

test('security: from the files workspace.yaml names, and a table nothing protects', () => {
  const d = build(product(), {
    workspace: { views: { security: { permissions: { path: 'perms.toml', format: 'toml' }, policies: { path: 'db', format: 'sql' } } } },
    files: new Map([
      ['perms.toml', '[company]\npublish = "yes"\npay = "own"\n\n[candidate]\napply = "yes"\n'],
      [
        'db/001.sql',
        'create table job_posts (id int);\ncreate table invoices (id int);\nCREATE POLICY "posts_rls" ON public.job_posts TO company USING (true);\n',
      ],
    ]),
  });
  const m = d.views.security.matrix!.find((x) => x.id === 'permissions')!;
  assert.deepEqual(m.cols, ['candidate', 'company']);
  assert.deepEqual(m.rows, ['apply', 'pay', 'publish']);
  assert.deepEqual(m.cells, [
    ['yes', 'no'],
    ['no', 'own'],
    ['no', 'yes'],
  ]);
  assert.ok(d.views.security.edges.some((e) => e.from === 'policy:posts_rls' && e.to === 'table:job_posts'));
  assert.deepEqual(kinds(d, 'security'), ['unprotected table:invoices']);
});

test('context: the system, its roles, its components and the services each talks to', () => {
  const d = build(product(), {
    workspace: {
      project: 'acme',
      components: [
        { path: 'apps/app', modules: ['jobs'] },
        { path: 'packages/ui', modules: [] },
      ],
    },
    packages: { 'apps/app': { name: '@acme/app', dependencies: ['@acme/ui'] }, 'packages/ui': { name: '@acme/ui', dependencies: [] } },
    stack: [{ name: 'Next.js', kind: 'framework', component: 'apps/app', file: 'apps/app/package.json' }],
  });
  const v = d.views.context;
  assert.ok(v.nodes.some((n) => n.id === 'system:acme'));
  assert.ok(v.edges.some((e) => e.from === 'role:company' && e.to === 'system:acme'));
  assert.ok(v.edges.some((e) => e.from === 'component:apps/app' && e.to === 'component:packages/ui' && e.type === 'depends on'));
  assert.ok(v.edges.some((e) => e.from === 'component:apps/app' && e.to === 'INT-01' && e.label === 'Payments'));
  assert.deepEqual(v.nodes.find((n) => n.id === 'component:apps/app')!.stack, ['framework: Next.js']);
  assert.equal(d.product, 'acme');
});

test('business: a process with no mark or an unknown module is loose, though the view is gone (DEC-47)', () => {
  const f = product();
  f['spec/foundations/business-map/as-is.md'] =
    '# As-is\n\n## Processes\n\n| PRC | Process | Roles |\n|---|---|---|\n| PRC-01 | Post a job | recruiter · manager |\n| PRC-02 | Invoice | finance |\n';
  f['spec/foundations/business-map/to-be.md'] =
    '# To-be\n\n## Processes\n\n| PRC | Mark | Module | Roles |\n|---|---|---|---|\n| PRC-01 | taken | jobs | recruiter |\n| PRC-02 | | ledger | finance |\n';
  const d = build(f);
  assert.equal(d.views.business, undefined);
  assert.deepEqual(kinds(d, 'business').sort(), ['no-mark PRC-02', 'unknown-module PRC-02']);
});

test('an ID linked to another spec is defined there', () => {
  const f = product();
  f['spec/modules/README.md'] +=
    '\nOne place ([`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01)).\n';
  assert.deepEqual(build(f).loose, []);
});

test('this repository and the template build, and every loose item names its file and line', () => {
  for (const root of [REPO, `${REPO}template`]) {
    const d = viewData(readSpec(readFiles(root)));
    assert.deepEqual(Object.keys(d.views), KINDS);
    for (const l of d.loose) assert.ok(l.at && l.line >= 1 && l.says && l.message, JSON.stringify(l));
  }
});

test("FR-VEW-11.AC1: an ID with a reference's prefix is that reference's, never loose nor this spec's", () => {
  const f = product();
  const p = 'spec/foundations/domain/job-post.md';
  f[p] = f[p].replace('published for candidates.', 'published for candidates. It builds on `openpedd:ENT-20` and `openpedd:ENT-01`.');
  const d = build(f);
  assert.deepEqual(d.loose, [], JSON.stringify(d.loose, null, 1));
  assert.ok(!d.views.entities.edges.some((e) => e.from === 'ENT-01' && e.to === 'ENT-01'));
  assert.ok(!Object.values(d.views).some((v) => v.nodes.some((n) => n.id === 'ENT-20') || v.edges.some((e) => e.to === 'ENT-20')));
});

test('FR-VEW-12.AC1: a criterion written AC-<MOD>-nn, a row of the criteria table, proves its requirement', () => {
  const f = product();
  const p = 'spec/modules/jobs/prd.md';
  f[p] = f[p].replace('| company | `AC1` | F1 |', '| company | `AC-JOB-01` | F1 |').replace('| `FR-JOB-01.AC1` |', '| `AC-JOB-01` |');
  assert.match(f[p], /`AC-JOB-01` \| F1/);
  const d = build(f);
  assert.ok(!kinds(d, 'prd').includes('no-criterion FR-JOB-01'), JSON.stringify(kinds(d, 'prd')));
});

const fmx = (title: string) => `---\ntitle: ${title}\ndescription: ${title}\nowner: Ana\nversion: "1.0"\nupdated: "2026-11-23"\n---\n\n`;
const withBusiness = () => {
  const f = product();
  f['spec/foundations/business-map/as-is.md'] = `${fmx('Business Map · as-is')}## People

| Role | How many | Reports to | Does |
|---|---|---|---|
| Founder | 1 | — | Runs it |
| Seller | 1 | Founder | Sells |
| Product engineer | 2 | Founder | Builds |

## Processes

| ID | Process | Starts with | Roles | Tools | How often | Confirmed by |
|---|---|---|---|---|---|---|
| \`PRC-01\` | Ask for a change | The client wants something | Seller · Product engineer | WhatsApp | Weekly | Seller |

### PRC-01 · Ask for a change

| Step | Role | Does | Tool |
|---|---|---|---|
| 1 | Seller | Hears the request | WhatsApp |
| 2 | Product engineer | Writes it down | Linear |
| 3 | Seller | Confirms it with the client | WhatsApp |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · Not worth it | 2 | The engineer says no | Declined |

## Tools and spreadsheets

## Pains
`;
  f['spec/foundations/glossary.md'] = `${fmx('Glossary')}## Jobs

| Name | Is | Defined in |
|---|---|---|
| Job post | What a company publishes | [\`ENT-01\`](domain/job-post.md) |

## Names no longer used

| Old name | Now |
|---|---|
| Offer | Job post |
`;
  return f;
};

test('FR-VEW-10.AC1: the prd view has modules and PRDs as its first level, each PRD linked to its flows', () => {
  const d = build(product());
  const level1 = d.views.prd.nodes.filter((n) => n.level === 1);
  assert.deepEqual(level1.map((n) => n.id).sort(), [
    'module:billing',
    'module:jobs',
    'prd:spec/modules/billing/prd.md',
    'prd:spec/modules/jobs/prd.md',
  ]);
  assert.ok(d.views.prd.edges.some((e) => e.from === 'prd:spec/modules/jobs/prd.md' && e.to === 'jobs:F1'));
  assert.deepEqual(level1.find((n) => n.id === 'prd:spec/modules/jobs/prd.md')!.requirements, ['2 draft']);
});

test('FR-VEW-13.AC1: the glossary lists each name with what it is, and its old names apart', () => {
  const d = build(withBusiness());
  const m = d.views.glossary.matrix!;
  assert.deepEqual(
    m.map((x) => x.title),
    ['Jobs', 'Names no longer used'],
  );
  assert.deepEqual(m[0].rows, ['Job post']);
  assert.deepEqual(m[0].cells[0], ['What a company publishes', 'ENT-01']);
  assert.deepEqual(kinds(d, 'glossary'), []);
  const f = withBusiness();
  f['spec/foundations/glossary.md'] = f['spec/foundations/glossary.md'].replace('[`ENT-01`](domain/job-post.md)', '[post](domain/post.md)');
  assert.deepEqual(kinds(build(f), 'glossary'), ['undefined-term Job post']);
});

test('FR-VEW-24.AC1: a name defined in an industry glossary links to it and is not loose', () => {
  const f = withBusiness();
  f['spec/foundations/glossary.md'] = f['spec/foundations/glossary.md'].replace(
    '[`ENT-01`](domain/job-post.md)',
    '[industry](https://github.com/openpedd/openpedd/blob/main/industries/property-insurance-ar/glossary.md#la-plata)',
  );
  assert.deepEqual(kinds(build(f), 'glossary'), []);
});

test('FR-VEW-26.AC1: each Glossary name carries its label per locale column, and none when the Glossary has no such column', () => {
  const f = withBusiness();
  assert.equal(build(f, { workspace: { locales: ['en', 'es'] } }).names, undefined);
  f['spec/foundations/glossary.md'] = f['spec/foundations/glossary.md'].replace(
    `| Name | Is | Defined in |
|---|---|---|
| Job post | What a company publishes | [\`ENT-01\`](domain/job-post.md) |`,
    `| Name | Is | Defined in | en | es |
|---|---|---|---|---|
| Job post | What a company publishes | [\`ENT-01\`](domain/job-post.md) | Job post | Aviso |
| \`open\` · \`closed\` | States of a job post | [\`ENT-01\`](domain/job-post.md) | Open · Closed | abierto · cerrado |
| Recruiter | A role | [\`ENT-01\`](domain/job-post.md) | | |`,
  );
  assert.deepEqual(build(f, { workspace: { locales: ['en', 'es'] } }).names, {
    'Job post': { en: 'Job post', es: 'Aviso' },
    closed: { en: 'Closed', es: 'cerrado' },
    open: { en: 'Open', es: 'abierto' },
  });
  // The prose's language counts as a locale; a column of a locale not declared is not a label.
  assert.deepEqual(Object.keys(build(f, { workspace: { language: 'es' } }).names!.open), ['en', 'es']);
  assert.deepEqual(Object.keys(build(f).names!.open), ['en']);
});

const withLabels = () => {
  const f = withBusiness();
  f['spec/foundations/glossary.md'] = f['spec/foundations/glossary.md'].replace(
    `| Name | Is | Defined in |
|---|---|---|
| Job post | What a company publishes | [\`ENT-01\`](domain/job-post.md) |`,
    `| Name | Is | Defined in | en | es |
|---|---|---|---|---|
| Job Post | What a company publishes | [\`ENT-01\`](domain/job-post.md) | Job post | Aviso |
| \`draft\` · \`published\` | States of a job post | [\`ENT-01\`](domain/job-post.md) | | borrador · publicado |
| \`title\` | What the role is called | [\`ENT-01\`](domain/job-post.md) | | título |
| company | A role | [\`ENT-01\`](domain/job-post.md) | | empresa |`,
  );
  return f;
};

test('FR-VEW-26.AC2: the views by the labels of a locale; a name with none as written, the IDs unchanged', () => {
  const d = build(withLabels(), { workspace: { language: 'es' } });
  const es = localizeViews(d, 'es');
  const states = es.views.states.nodes.filter((n) => n.group === 'ENT-01' || String(n.id).startsWith('ENT-01:'));
  assert.ok(states.some((n) => n.id === 'ENT-01:draft' && n.label === 'borrador' && n.written === 'draft'));
  assert.ok(states.some((n) => n.id === 'ENT-01:closed' && n.label === 'closed' && !('written' in n)));
  const t = es.views.states.edges.find((e) => e.from === 'ENT-01:draft')!;
  assert.equal(t.label, 'The company publishes it · by empresa');
  const post = es.views.entities.nodes.find((n) => n.id === 'ENT-01')!;
  assert.equal(post.label, 'Aviso');
  assert.ok((post.fields as { name: string; written?: string }[]).some((x) => x.name === 'título' && x.written === 'title'));
  assert.equal(localizeViews(d, 'en').views.entities.nodes.find((n) => n.id === 'ENT-01')!.label, 'Job post');
  // Guards are names; the prose around them is the spec's.
  assert.equal(
    localizeLabel(d.names, 'es', 'When company leaves [title = draft] · by company'),
    'When company leaves [título = borrador] · by empresa',
  );
  const bare = build(product());
  assert.equal(localizeViews(bare, 'es'), bare);
  assert.deepEqual(namesLocales(d.names), ['en', 'es']);
  // The page carries the locale and the code that applies it, and opens in it.
  const html = renderViews(d, { locale: 'es' });
  assert.ok(html.includes('"locale":"es"'));
  assert.match(html, /function localizeViews\(/);
  assert.doesNotMatch(html, /^export /m);
  assert.ok(!renderViews(d).includes('"locale"'));
});

test('FR-VEW-27.AC1: a name with no label in a declared locale is loose, and none is owed in en', () => {
  const f = withLabels();
  assert.deepEqual(kinds(build(f, { workspace: { locales: ['en'] } }), 'glossary'), []);
  assert.deepEqual(kinds(build(f, { workspace: { language: 'es' } }), 'glossary'), []);
  f['spec/foundations/glossary.md'] = f['spec/foundations/glossary.md'].replace('| empresa |', '| |').replace('borrador · publicado', 'borrador');
  const d = build(f, { workspace: { locales: ['en', 'es'] } });
  assert.deepEqual(kinds(d, 'glossary'), ['unlabelled draft · published', 'unlabelled company']);
  assert.match(d.loose.find((l) => l.id === 'company')!.message, /no `es` label/);
  // A locale the Glossary has no column for is one item per table.
  assert.deepEqual(
    kinds(build(f, { workspace: { locales: ['en', 'pt'] } }), 'glossary').filter((k) => / Jobs$/.test(k)),
    ['unlabelled Jobs'],
  );
});

test('FR-VEW-15.AC1: an activity has one initial node, actions in lanes, a decision where an alternate leaves, and a final per ending', () => {
  const d = build(withBusiness());
  const v = d.views.activity;
  const of = (t: string) => v.nodes.filter((n) => n.type === t);
  assert.equal(of('initial').length, 1);
  assert.equal(of('initial')[0].label, 'The client wants something');
  assert.deepEqual(
    of('action').map((n) => n.lane),
    ['Seller', 'Product engineer', 'Seller'],
  );
  assert.equal(of('decision').length, 1);
  assert.deepEqual(
    of('final')
      .map((n) => n.label)
      .sort(),
    ['Declined', 'Ends'],
  );
  assert.ok(v.edges.some((e) => e.from === 'act:as-is:PRC-01:2' && e.to === 'act:as-is:PRC-01:decision-2'));
  assert.deepEqual(v.matrix![0].cols, ['Seller', 'Product engineer', 'Tool']);
  assert.deepEqual(kinds(d, 'activity'), []);
});

test('FR-VEW-15.AC1: a process with the system starts as it does today when the to-be does not say', () => {
  const f = withBusiness();
  const toBe = f['spec/foundations/business-map/to-be.md'] ?? '---\ntitle: To-be\n---\n\n# To-be\n\n## Processes\n';
  f['spec/foundations/business-map/to-be.md'] =
    `${toBe}\n### PRC-01 · Answer a client\n\n| Step | Role | Does | Tool |\n|---|---|---|---|\n| 1 | Seller | Loads the request | System |\n`;
  const v = build(f).views.activity;
  const start = v.nodes.find((n) => n.group === 'to-be:PRC-01' && n.type === 'initial');
  assert.equal(start?.label, 'The client wants something');
});

test('FR-VEW-22.AC1: an activity shows each object in its state', () => {
  const f = withBusiness();
  const p = 'spec/foundations/business-map/as-is.md';
  f[p] = f[p]
    .replace(
      '| Step | Role | Does | Tool |\n|---|---|---|---|\n| 1 | Seller | Hears the request | WhatsApp |\n| 2 | Product engineer | Writes it down | Linear |',
      '| Step | Role | Does | Tool | Object |\n|---|---|---|---|---|\n| 1 | Seller | Hears the request | WhatsApp | |\n| 2 | Product engineer | Writes it down | Linear | [`ENT-01`](../domain/job-post.md) · `draft` |',
    )
    .replace(
      '| 3 | Seller | Confirms it with the client | WhatsApp |',
      '| 3 | Seller | Confirms it with the client | WhatsApp | ENT-01 · published; ENT-09 · sent |',
    )
    .replace(
      '## Processes',
      '## Business use cases\n\n| BUC | Business use case | Kind | Business actor | Processes |\n|---|---|---|---|---|\n| `BUC-01` | Change the product | `core` | Client | `PRC-01` |\n\n## Processes',
    );
  const d = build(f);
  const v = d.views.activity;
  const objects = v.nodes.filter((n) => n.type === 'object');
  assert.deepEqual(
    objects.map((n) => n.label),
    ['Job Post [draft]', 'Job Post [published]'],
  );
  assert.ok(v.edges.some((e) => e.type === 'object-flow' && e.from === 'act:as-is:PRC-01:2' && e.to === objects[0].id));
  assert.ok(!v.nodes.some((n) => String(n.group).startsWith('overview:')), 'no business-use-case overview (DEC-47)');
  assert.deepEqual(kinds(d, 'activity'), ['unknown-entity PRC-01']);
  f[p] = f[p].replace('ENT-09 · sent', 'ENT-01 · archived');
  assert.deepEqual(kinds(build(f), 'activity'), ['unknown-state PRC-01']);
});

const withLoops = () => {
  const f = withBusiness();
  const p = 'spec/foundations/business-map/as-is.md';
  f[p] = f[p].replace(
    /### PRC-01 · Ask for a change[\s\S]*?## Tools and spreadsheets/,
    `### PRC-01 · Ask for a change

| Step | Role | Does | Tool |
|---|---|---|---|
| 1 | Seller | Hears the request | WhatsApp |
| 2 | Product engineer | Writes it down | Linear |
| 3a | Seller | Confirms it with the client | WhatsApp |
| 3b | Product engineer | Estimates it | Linear |
| 4 | Seller | Sends the quote | Email |

| Flow | From | If | What changes | Ends in |
|---|---|---|---|---|
| Alternate · Declined | 2 | the client declines | The engineer asks again | step 1 |
| Alternate · Urgent | 1 | the request is urgent | The write-up is skipped | 4 |

## Tools and spreadsheets`,
  );
  return f;
};

test('FR-VEW-15.AC2: a guard from `If` and `[else]` on the main path, an alternate looping back and one merging forward, 3a · 3b between a fork and a join', () => {
  const d = build(withLoops());
  const v = d.views.activity;
  const id = (x: string) => `act:as-is:PRC-01:${x}`;
  const edge = (from: string, to: string) => v.edges.find((e) => e.from === id(from) && e.to === id(to));
  // The decision after step 2: the guard to the alternate, [else] to the fork of 3a · 3b.
  assert.equal(edge('2', 'decision-2')?.type, 'next');
  assert.equal(edge('decision-2', 'alt-1')?.label, '[the client declines]');
  assert.equal(edge('decision-2', 'fork-3')?.label, '[else]');
  // The alternate ending in `step 1` returns to step 1: a loop, no final node.
  assert.equal(edge('alt-1', '1')?.label, 'returns');
  // The alternate from step 1 ending in `4` merges forward into step 4.
  assert.equal(edge('decision-1', 'alt-2')?.label, '[the request is urgent]');
  assert.equal(edge('decision-1', '2')?.label, '[else]');
  assert.equal(edge('alt-2', '4')?.label, 'returns');
  assert.deepEqual(
    v.nodes.filter((n) => n.type === 'final').map((n) => n.label),
    ['Ends'],
  );
  // 3a and 3b run in parallel between the fork and the join; the join goes on to step 4.
  assert.deepEqual(
    v.nodes.filter((n) => n.type === 'fork' || n.type === 'join').map((n) => n.id),
    [id('fork-3'), id('join-3')],
  );
  for (const s of ['3a', '3b']) {
    assert.ok(edge('fork-3', s), s);
    assert.ok(edge(s, 'join-3'), s);
  }
  assert.ok(edge('join-3', '4'));
  assert.ok(edge('4', 'end'));
  // Every node carries its lane.
  assert.ok(
    v.nodes.every((n) => typeof n.lane === 'string' && n.lane),
    JSON.stringify(v.nodes.filter((n) => !n.lane)),
  );
  assert.equal(v.nodes.find((n) => n.id === id('3b'))!.lane, 'Product engineer');
  assert.deepEqual(kinds(d, 'activity'), []);
});

test("FR-VEW-15.AC2: layoutActivity puts each lane's nodes in its lane column and draws the loop as a back edge", async () => {
  const { layoutActivity } = await import('../dist/views/uml.js');
  const v = build(withLoops()).views.activity;
  const g = 'as-is:PRC-01';
  const nodes = v.nodes.filter((n) => n.group === g);
  const ids = new Set(nodes.map((n) => n.id));
  const dg = layoutActivity(
    g,
    nodes,
    v.edges.filter((e) => ids.has(e.from)),
  );
  assert.deepEqual(
    dg.lanes.map((l) => l.label),
    ['Seller', 'Product engineer'],
  );
  for (const s of dg.shapes.filter((x) => x.n.type !== 'object')) {
    const lane = dg.lanes.find((l) => l.label === s.n.lane)!;
    assert.ok(s.x >= lane.x && s.x + s.w <= lane.x + lane.w, `${s.n.id} in ${lane.label}`);
  }
  const line = (from: string, to: string) => dg.lines.find((l) => l.e.from === `act:${g}:${from}` && l.e.to === `act:${g}:${to}`)!;
  assert.equal(line('alt-1', '1').back, true);
  assert.equal(line('alt-2', '4').back, false);
  assert.equal(line('1', 'decision-1').back, false);
  // 3a and 3b share a row.
  const y = (s: string) => dg.shapes.find((x) => x.n.id === `act:${g}:${s}`)!.y;
  assert.equal(y('3a'), y('3b'));
});

const PAY = `sequenceDiagram
  actor C as Company
  participant A as App
  participant G as Gateway
  C->>A: Pays the invoice
  A->>G: Charges the card
  G--)A: Webhook: paid
  alt payment fails
    A->>G: Retries the charge
  else paid
    A-->>C: Shows the receipt
  end`;
const withSequence = (diagram: string | null) => {
  const f = product();
  const p = 'spec/modules/billing/prd.md';
  f[p] = f[p].replace(
    '## Requirements',
    `### F2 · Pay

| Step | Role | Does |
|---|---|---|
| 1 | company | Pays by card |

#### Sequence

${diagram === null ? 'To draw.' : `\`\`\`mermaid\n${diagram}\n\`\`\``}

## Requirements`,
  );
  return f;
};

test('FR-VEW-38.AC1: a sequence from a PRD flow: participants in order, the call, the reply, the asynchronous webhook, the retry inside alt', () => {
  const d = build(withSequence(PAY));
  const v = d.views.sequence;
  assert.equal(v.empty, null);
  const g = 'modules/billing/prd:F2';
  const seq = v.nodes.find((n) => n.type === 'sequence')!;
  assert.equal(seq.id, `seq:${g}`);
  assert.equal(seq.label, 'F2 · Pay');
  assert.equal(seq.mermaid, PAY);
  assert.equal(seq.at, 'spec/modules/billing/prd.md');
  const parts = v.nodes.filter((n) => n.type === 'participant' || n.type === 'actor').sort((x, y) => Number(x.order) - Number(y.order));
  assert.deepEqual(
    parts.map((n) => [n.id, n.type, n.label, n.order]),
    [
      [`seq:${g}:C`, 'actor', 'Company', 0],
      [`seq:${g}:A`, 'participant', 'App', 1],
      [`seq:${g}:G`, 'participant', 'Gateway', 2],
    ],
  );
  assert.deepEqual(
    [...v.edges]
      .sort((x, y) => Number(x.seq) - Number(y.seq))
      .map((e) => [e.seq, e.from.split(':').pop(), e.to.split(':').pop(), e.type, e.label, e.fragment ?? null]),
    [
      [1, 'C', 'A', 'sync', 'Pays the invoice', null],
      [2, 'A', 'G', 'sync', 'Charges the card', null],
      [3, 'G', 'A', 'async', 'Webhook: paid', null],
      [4, 'A', 'G', 'sync', 'Retries the charge', 'alt [payment fails]'],
      [5, 'A', 'C', 'reply', 'Shows the receipt', 'alt [paid]'],
    ],
  );
  assert.deepEqual(kinds(d, 'sequence'), []);
});

test('FR-VEW-38.AC1: parseSequence reads a lost message and nested fragments, and leaves out lines it does not know', async () => {
  const { parseSequence } = await import('../dist/views/sequence.js');
  const s = parseSequence(
    'sequenceDiagram\n  autonumber\n  Note over A: x\n  loop every minute\n    opt queue not empty\n      A-xB: Drops\n    end\n  end\n',
  );
  assert.deepEqual(
    s.participants.map((p) => p.id),
    ['A', 'B'],
  );
  assert.deepEqual(s.messages, [{ from: 'A', to: 'B', kind: 'lost', text: 'Drops', fragment: 'loop [every minute] › opt [queue not empty]' }]);
});

test('FR-VEW-38.AC2: a `#### Sequence` with no Mermaid block under it is loose, naming the flow', () => {
  const d = build(withSequence(null));
  const l = d.loose.filter((x) => x.view === 'sequence');
  assert.deepEqual(
    l.map((x) => `${x.kind} ${x.id}`),
    ['empty-sequence modules/billing/prd:F2'],
  );
  assert.equal(l[0].says, 'F2 · Pay');
  assert.equal(l[0].at, 'spec/modules/billing/prd.md');
  assert.equal(firstView(d), 'sequence');
  assert.deepEqual(d.views.sequence.nodes, []);
});

test('FR-VEW-38.AC1: layoutSequence and toMermaid: a column per participant in order, the alt framed, the diagram exported as written', async () => {
  const { layoutSequence } = await import('../dist/views/uml.js');
  const v = build(withSequence(PAY)).views.sequence;
  const dg = layoutSequence('modules/billing/prd:F2', v.nodes, v.edges);
  assert.equal(dg.title, 'F2 · Pay');
  assert.deepEqual(
    dg.lanes.map((l) => l.label),
    ['Company', 'App', 'Gateway'],
  );
  assert.deepEqual(
    dg.lines.map((l) => l.dashed),
    [false, false, false, false, true],
  );
  assert.deepEqual(
    dg.frames.map((f) => f.label),
    ['alt [payment fails]', 'alt [paid]'],
  );
  assert.equal(toMermaid(v, 'sequence'), `**F2 · Pay**\n\n\`\`\`mermaid\n${PAY}\n\`\`\`\n`);
});

test('FR-VEW-18.AC1: diffViews gives per kind what was added, changed and removed, and refuses two formats', async () => {
  const { diffViews } = await import('../dist/views/diff.js');
  const a = build(product());
  const f = product();
  f['spec/foundations/domain/tag.md'] =
    '---\ntitle: Tag\n---\n# ENT-03 · Tag\n\nA word on a post.\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| `name` | text | The word |\n';
  f['spec/foundations/domain/job-post.md'] = f['spec/foundations/domain/job-post.md'].replace('# ENT-01 · Job Post', '# ENT-01 · Job Offer');
  const b = build(f);
  const d = diffViews(a, b);
  assert.deepEqual(d.kinds.entities.added, ['ENT-03']);
  assert.deepEqual(d.kinds.entities.changed, ['ENT-01']);
  for (const [k, x] of Object.entries(d.kinds))
    if (!['entities', 'security'].includes(k)) assert.equal(x.count.added + x.count.changed + x.count.removed, 0, k);
  assert.deepEqual(d.kinds.security.changed, ['ENT-01'], 'a security rule cites the entity');
  assert.deepEqual(
    diffViews(b, a).kinds.entities.removed.map((n) => n.id),
    ['ENT-03'],
  );
  assert.throws(() => diffViews({ ...a, format: 0 }, b), /format/);
});

test('FR-VEW-20.AC1: a module listed unmapped exists, and an entity another document cites is not loose', () => {
  const entity =
    '---\ntitle: Stock\ndescription: x\n---\n\n# ENT-01 · Stock\n\nWhat is in a cold room.\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| `qty` | number | How much |\n';
  const files = (listed: boolean) => ({
    'spec/modules/README.md': `---\ntitle: Modules\n---\n\n| Module | Code | PRDs |\n|---|---|---|\n${listed ? '| `stock` | `STK` | `unmapped` |\n' : ''}`,
    'spec/foundations/domain/stock.md': entity,
    'spec/decisions/DEC-01-one-stock.md':
      '---\ntitle: One stock\n---\n\n# DEC-01 · One stock\n\nOne stock for every company ([`ENT-01`](../foundations/domain/stock.md)).\n',
    'spec/foundations/business-map/to-be.md':
      '---\ntitle: To-be\n---\n\n## People\n\n| Role | How many | Reports to | Does |\n|---|---|---|---|\n| Worker | 1 | — | Counts |\n\n## Processes\n\n| ID | Process | Mark | Module | Roles |\n|---|---|---|---|---|\n| `PRC-01` | Count the stock | `taken` | `stock` | Worker |\n\n## Modules\n\n## Order\n',
  });
  const on = build(files(true));
  assert.deepEqual(kinds(on, 'business'), []);
  assert.deepEqual(kinds(on, 'entities'), []);
  const off = build(files(false));
  assert.deepEqual(kinds(off, 'business'), ['unknown-module PRC-01']);
  assert.deepEqual(kinds(off, 'entities'), ['not-cited ENT-01']);
});

test('FR-VEW-21.AC1: a business use case with no actor or an unknown process, and a process no use case realizes, are loose; their views are gone (DEC-47)', () => {
  const f = product();
  f['spec/foundations/business-map/as-is.md'] =
    "# As-is\n\n## Business use cases\n\n| BUC | Business use case | Kind | Business actor | Processes |\n|---|---|---|---|---|\n| `BUC-01` | Sell by the box | core | Market customer | `PRC-01` |\n| `BUC-02` | Know the day's result | management | — | `PRC-02` |\n| `BUC-03` | Supply a supermarket | core | — | `PRC-09` |\n\n## Processes\n\n| PRC | Process | Roles |\n|---|---|---|\n| PRC-01 | Sell | seller |\n| PRC-02 | Close the day | owner |\n| PRC-03 | Count the stock | worker |\n";
  const d = build(f);
  assert.equal(d.views['use-cases'], undefined);
  assert.deepEqual(kinds(d, 'business').sort(), ['no-business-actor BUC-03', 'no-use-case PRC-03', 'undefined-id BUC-03']);
  assert.ok(!kinds(d).some((k) => /BUC-0[12]$/.test(k)));
});

test('FR-VEW-23.AC1: a business use case including one that does not exist is loose', () => {
  const f = product();
  f['spec/foundations/business-map/as-is.md'] =
    '# As-is\n\n## Business use cases\n\n| BUC | Business use case | Kind | Business actor | Processes | Includes | Extends |\n|---|---|---|---|---|---|---|\n| `BUC-01` | Sell by the box | core | Market customer | `PRC-01` | `BUC-02` | — |\n| `BUC-02` | Weigh the box | supporting | — | `PRC-02` | — | — |\n| `BUC-03` | Sell on credit | core | Market customer | `PRC-03` | — | `BUC-01` · when the customer has an account |\n| `BUC-04` | Return a box | core | Market customer | `PRC-04` | `BUC-09` | — |\n\n## Processes\n\n| PRC | Process | Roles |\n|---|---|---|\n| PRC-01 | Sell | seller |\n| PRC-02 | Weigh | seller |\n| PRC-03 | Credit | seller |\n| PRC-04 | Return | seller |\n';
  const d = build(f);
  assert.ok(kinds(d, 'use-cases').includes('missing-end buc:BUC-04'));
});

test('FR-VEW-26.AC3: a label that is a name and what the view adds keeps the rest, and a lane is a name', async () => {
  const { labelOf, localizeViews } = await import('../dist/views/names.js');
  const names = { 'Supply a supermarket': { es: 'Abastecer a un supermercado' }, Manager: { es: 'Encargada' } };
  assert.equal(labelOf(names, 'es', 'Supply a supermarket · core'), 'Abastecer a un supermercado · core');
  assert.equal(labelOf(names, 'es', 'Sell · core'), 'Sell · core');
  const d = localizeViews(
    {
      names,
      views: { activity: { nodes: [{ id: 'a', type: 'action', label: 'Carga el pedido', lane: 'Manager' }], edges: [] } },
    } as unknown as Localizable,
    'es',
  );
  assert.equal(d.views.activity.nodes[0].lane, 'Encargada');
  assert.equal(d.views.activity.nodes[0].label, 'Carga el pedido');
});

test('FR-VEW-26.AC3: a process with its ID in front reads by its label', async () => {
  const { labelOf } = await import('../dist/views/names.js');
  const names = { 'Take the supermarket orders': { es: 'Tomar los pedidos de los súper' } };
  assert.equal(labelOf(names, 'es', 'PRC-01 · Take the supermarket orders'), 'PRC-01 · Tomar los pedidos de los súper');
});

test('RULE-31: two entities that hold many of each other are loose until an associative entity sits between them', () => {
  const f = product();
  f['spec/foundations/domain/invoice.md'] += '| `posts` | ENT-01[] | The posts it bills |\n';
  assert.deepEqual(
    kinds(build(f), 'entities').filter((k) => k.startsWith('many-to-many')),
    ['many-to-many ENT-01'],
  );
  assert.match(build(f).loose.find((l) => l.kind === 'many-to-many')!.message, /associative entity/);
  // Each side holding one of the other, a one to many: nothing loose.
  f['spec/foundations/domain/invoice.md'] = f['spec/foundations/domain/invoice.md'].replace('| `posts` | ENT-01[] |', '| `post` | ENT-01 |');
  assert.deepEqual(
    kinds(build(f), 'entities').filter((k) => k.startsWith('many-to-many')),
    [],
  );
});

test('security: a column written short reads as the role its legend names, in the foundation and in a PRD', async () => {
  const { abbreviationsOf } = await import('../dist/views/security.js');
  assert.deepEqual(abbreviationsOf('Columns: **Ops** Operations partner · **Fin** Finance\npartner · **PW** Plant worker.'), {
    Ops: 'Operations partner',
    Fin: 'Finance partner',
    PW: 'Plant worker',
  });
  assert.deepEqual(abbreviationsOf('Nothing short here.'), {});
});

test('prd: each PRD comes as a document, its sections in order with what each lacks (FR-VEW-33)', async () => {
  const { prdDocument } = await import('../dist/model/prd-document.js');
  const text = `---
title: Claims
---

# Claims

## Frame

Who files a claim.

## Flows

### F1 · File

| Step | Role | Does |
|---|---|---|
| 1 | Client | Files it |
| 2 | | Checks it |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Exception · No policy | F1.1 | Refused | Nothing filed |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| \`FR-CLM-01\` | The system shall file a claim | Why | Client | \`FR-CLM-01.AC1\` | F1 | \`draft\` |
| \`FR-CLM-02\` | The system shall warn | Why | Client | — | F1 | \`draft\` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| \`FR-CLM-01.AC1\` | A policy | Filed | Saved |
`;
  const d = prdDocument(text);
  assert.deepEqual(
    d.sections.map((s) => s.key),
    ['frame', 'metric', 'appetite', 'flows', 'requirements', 'permissions', 'states', 'contracts', 'screens', 'criteria', 'testData', 'variations'],
  );
  const by = Object.fromEntries(d.sections.map((s) => [s.key, s]));
  assert.deepEqual(by.states.missing, [{ code: 'absent' }]);
  assert.deepEqual(by.flows.missing, [{ code: 'step-no-role', id: 'F1.2' }]);
  assert.equal(by.flows.alternates![0].kind, 'exception');
  assert.deepEqual(by.requirements.missing, [{ code: 'no-nfr' }, { code: 'no-criterion', id: 'FR-CLM-02' }]);
  assert.equal(by.criteria.criteria![0].then, 'Saved');
});

test('FR-VEW-39.AC1: whose each table is and where each role counts, and what is left blank', () => {
  const f = product();
  const fm = (t: string) => `---\ntitle: ${t}\ndescription: ${t}\nowner: Ana\nversion: "1.0"\nupdated: "2026-11-22"\n---\n\n`;
  f['spec/foundations/domain/index.md'] += '| `ENT-03` | [Company](company.md) |\n';
  f['spec/foundations/domain/company.md'] = `${fm('Company')}# ENT-03 · Company\n\nWho publishes posts; its people belong to it.\n`;
  f['spec/foundations/security/README.md'] = f['spec/foundations/security/README.md'].replace(
    '| Table | Protected by | Roles | Rule |\n|---|---|---|---|\n| `job_posts` | `posts_rls` | company | Only its company writes it |',
    '| Table | Protected by | Roles | Rule | Owner |\n|---|---|---|---|---|\n| `job_posts` | `posts_rls` | company | Only its company writes it | Company (company_id) |\n| `invoices` | `invoices_rls` | company | Only its company reads it | |',
  );
  f['spec/foundations/roles/README.md'] += '\n## Roles\n\n| Role | Held in |\n|---|---|\n| company | Company |\n';
  const d = build(f);
  const s = d.views.security;
  assert.deepEqual(s.matrix!.find((m) => m.id === 'tables')!.cols, ['Protected by', 'Roles', 'Rule', 'Owner']);
  assert.ok(s.edges.some((e) => e.from === 'table:job_posts' && e.to === 'ent-group:ENT-03' && e.type === 'owned by' && e.label === 'company_id'));
  assert.ok(s.edges.some((e) => e.from === 'role:company' && e.to === 'ent-group:ENT-03' && e.type === 'held in'));
  assert.deepEqual(s.matrix!.find((m) => m.id === 'roles')!.cells, [['Company'], ['']]);
  assert.deepEqual(kinds(d, 'security').sort(), ['unheld role:candidate', 'unowned table:invoices']);
});

test('FR-VEW-39.AC2: neither written, the view as before and nothing loose for either', () => {
  const d = build(product());
  const s = d.views.security;
  assert.deepEqual(s.matrix!.find((m) => m.id === 'tables')!.cols, ['Protected by', 'Roles', 'Rule']);
  assert.equal(
    s.matrix!.find((m) => m.id === 'roles'),
    undefined,
  );
  assert.equal(
    s.nodes.some((n) => n.type === 'group'),
    false,
  );
  assert.deepEqual(kinds(d, 'security'), []);
});

test('FR-VEW-39: an owner or a role held in no entity is loose', () => {
  const f = product();
  f['spec/foundations/security/README.md'] = f['spec/foundations/security/README.md'].replace(
    '| Table | Protected by | Roles | Rule |\n|---|---|---|---|\n| `job_posts` | `posts_rls` | company | Only its company writes it |',
    '| Table | Protected by | Roles | Rule | Owner |\n|---|---|---|---|---|\n| `job_posts` | `posts_rls` | company | Only its company writes it | Team (team_id) |',
  );
  f['spec/foundations/roles/README.md'] += '\n## Roles\n\n| Role | Held in |\n|---|---|\n| company | Team |\n| candidate | everywhere |\n';
  assert.deepEqual(kinds(build(f), 'security').sort(), ['unknown-group role:company', 'unknown-group table:job_posts']);
});

test('FR-VEW-39.AC3: what each action acts on joins it to its tables, the role columns untouched', () => {
  const f = product();
  f['spec/foundations/roles/README.md'] = f['spec/foundations/roles/README.md'].replace(
    '| Action | company | candidate |\n|---|---|---|\n| Publish a post | yes | no |\n| Apply | no | yes |\n| Pay | own | no |',
    '| Action | company | candidate | Acts on |\n|---|---|---|---|\n| Publish a post | yes | no | `job_posts` |\n| Apply | no | yes | `applications` |\n| Pay | own | no | |\n| Sign out | yes | yes | — |',
  );
  const d = build(f);
  const s = d.views.security;
  assert.deepEqual(s.matrix!.find((m) => m.id === 'permissions')!.cols, ['company', 'candidate']);
  assert.ok(s.edges.some((e) => e.from === 'action:Publish a post' && e.to === 'table:job_posts' && e.type === 'acts on'));
  assert.equal(
    s.edges.some((e) => e.from === 'action:Sign out' && e.type === 'acts on'),
    false,
  );
  assert.deepEqual(s.matrix!.find((m) => m.id === 'actions')!.cells, [['job_posts'], ['applications'], [''], ['—']]);
  assert.deepEqual(kinds(d, 'security').sort(), ['unknown-table action:Apply', 'untargeted action:Pay']);
});

test('FR-VEW-39.AC4: a table with several policies says its owner once, and two owners are loose', () => {
  const withRows = (rows: string) => {
    const f = product();
    f['spec/foundations/security/README.md'] = f['spec/foundations/security/README.md'].replace(
      '| Table | Protected by | Roles | Rule |\n|---|---|---|---|\n| `job_posts` | `posts_rls` | company | Only its company writes it |',
      `| Table | Protected by | Roles | Rule | Owner |\n|---|---|---|---|---|\n${rows}`,
    );
    return build(f);
  };
  const row = (policy: string, owner: string) => `| \`job_posts\` | \`${policy}\` | company | Its rule | ${owner} |`;
  const owner = (d: ReturnType<typeof build>) => d.views.security.matrix!.find((m) => m.id === 'tables')!.cells[0][3];
  for (const [a, b] of [
    ['person (user_id)', ''],
    ['', 'person (user_id)'],
    ['person', 'person (user_id)'],
    ['person (user_id)', 'person (user_id)'],
  ]) {
    const d = withRows(`${row('posts_read', a)}\n${row('posts_write', b)}`);
    assert.equal(owner(d), 'person (user_id)', `${a} · ${b}`);
    assert.deepEqual(kinds(d, 'security'), [], `${a} · ${b}`);
  }
  const d = withRows(`${row('posts_read', 'person (user_id)')}\n${row('posts_write', 'shared')}`);
  assert.equal(owner(d), 'person (user_id)');
  assert.deepEqual(kinds(d, 'security'), ['owner-differs table:job_posts']);
  assert.deepEqual(kinds(withRows(`${row('posts_read', '')}\n${row('posts_write', '')}`), 'security'), ['unowned table:job_posts']);
});

/** The product with its `Roles & Permissions` matrix and `Tables` rewritten, and Company as an entity people belong to. */
const scoped = (matrix: string, tables: string, roles = '') => {
  const f = product();
  const fm = (t: string) => `---\ntitle: ${t}\ndescription: ${t}\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-16"\n---\n\n`;
  f['spec/foundations/domain/index.md'] += '| `ENT-03` | [Company](company.md) |\n';
  f['spec/foundations/domain/company.md'] = `${fm('Company')}# ENT-03 · Company\n\nWho publishes posts; its people belong to it.\n`;
  f['spec/foundations/roles/README.md'] =
    f['spec/foundations/roles/README.md'].replace(
      '| Action | company | candidate |\n|---|---|---|\n| Publish a post | yes | no |\n| Apply | no | yes |\n| Pay | own | no |',
      matrix,
    ) + roles;
  f['spec/foundations/security/README.md'] = f['spec/foundations/security/README.md'].replace(
    '| Table | Protected by | Roles | Rule |\n|---|---|---|---|\n| `job_posts` | `posts_rls` | company | Only its company writes it |',
    `| Table | Protected by | Roles | Rule | Owner |\n|---|---|---|---|---|\n${tables}`,
  );
  return build(f);
};

test('FR-VEW-39.AC5: a person and a group own a row at once, and `shared` goes alone', () => {
  const owned = (owner: string) =>
    scoped(
      '| Action | company | candidate |\n|---|---|---|\n| Publish a post | yes | no |\n| Apply | no | yes |\n| Pay | yes | no |',
      `| \`job_posts\` | \`posts_rls\` | company | Its rule | ${owner} |`,
    );
  const d = owned('Company (company_id) · person (author_id · editor_id)');
  assert.equal(d.views.security.matrix!.find((m) => m.id === 'tables')!.cells[0][3], 'Company (company_id) · person (author_id · editor_id)');
  assert.deepEqual(
    d.views.security.edges.filter((e) => e.type === 'owned by').map((e) => [e.to, e.label]),
    [['ent-group:ENT-03', 'company_id']],
  );
  assert.deepEqual(kinds(d, 'security'), []);
  assert.deepEqual(kinds(owned('person · shared'), 'security'), ['owner-differs table:job_posts']);
  assert.deepEqual(kinds(owned('person (a) · person (b)'), 'security'), ['owner-differs table:job_posts']);
  assert.deepEqual(kinds(owned('person · Team'), 'security'), ['unknown-group table:job_posts']);
  // Two policies may name them in another order, and only one of them the fields.
  const two = (a: string, b: string) =>
    scoped(
      '| Action | company | candidate |\n|---|---|---|\n| Publish a post | yes | no |\n| Apply | no | yes |\n| Pay | yes | no |',
      `| \`job_posts\` | \`r\` | company | Reads | ${a} |\n| \`job_posts\` | \`w\` | company | Writes | ${b} |`,
    );
  assert.deepEqual(kinds(two('person · Company', 'Company (company_id) · person (author_id)'), 'security'), []);
  assert.deepEqual(kinds(two('person', 'Company · person'), 'security'), ['owner-differs table:job_posts']);
});

test('FR-VEW-40.AC1: a cell the matrix does not know is loose, never a silent `no`', () => {
  const d = scoped(
    '| Action | company | candidate |\n|---|---|---|\n| Publish a post | area | no |\n| Apply | | yes |\n| Pay | Own | no |',
    '| `job_posts` | `posts_rls` | company | Its rule | shared |',
  );
  assert.deepEqual(kinds(d, 'security'), ['unknown-cell action:Publish a post', 'unknown-cell action:Apply']);
  assert.match(d.loose.find((l) => l.kind === 'unknown-cell')!.message, /^`area` for company: a cell is `yes`, `own unit`, `own` or `no`$/);
  // The same in a PRD's own matrix.
  const f = product();
  const prd = Object.keys(f).find((p) => /^spec\/modules\/.*\.md$/.test(p) && /^\| Action \|/m.test(f[p]))!;
  f[prd] = f[prd].replace(/(\| Action \|.*\n\|[-|]+\|\n\| [^|]+\|) [^|]+\|/, '$1 sometimes |');
  assert.deepEqual(kinds(build(f), 'prd').filter((k) => k.startsWith('unknown-cell')).length, 1);
});

test('FR-VEW-40.AC2: `own unit` is told from `own`, and a cell reaching rows nobody owns is loose', () => {
  const matrix =
    '| Action | company | candidate | Acts on |\n|---|---|---|---|\n| Publish a post | own unit | own | `job_posts` |\n| Apply | no | yes | — |\n| Pay | own | no | — |';
  const roles = (candidate: string) => `\n## Roles\n\n| Role | Held in |\n|---|---|\n| company | Company |\n| candidate | ${candidate} |\n`;
  const both = scoped(matrix, '| `job_posts` | `posts_rls` | company | Its rule | Company (company_id) · person (author_id) |', roles('everywhere'));
  assert.deepEqual(
    both.views.security.edges.filter((e) => e.to === 'action:Publish a post').map((e) => [e.from, e.label]),
    [
      ['role:candidate', 'own'],
      ['role:company', 'own unit'],
    ],
  );
  assert.deepEqual(kinds(both, 'security'), []);
  const message = (d: ReturnType<typeof build>) => d.loose.filter((l) => l.kind === 'unscoped').map((l) => l.message);
  assert.deepEqual(message(scoped(matrix, '| `job_posts` | `posts_rls` | company | Its rule | Company |', roles('everywhere'))), [
    'candidate: `own`, and no table it acts on says which person owns its rows',
  ]);
  assert.deepEqual(message(scoped(matrix, '| `job_posts` | `posts_rls` | company | Its rule | person |', roles('everywhere'))), [
    'company: `own unit`, and no table it acts on says which group owns its rows',
  ]);
  assert.deepEqual(
    message(
      scoped(
        matrix.replace('| own | `job_posts`', '| own unit | `job_posts`'),
        '| `job_posts` | `posts_rls` | company | Its rule | Company |',
        roles('everywhere'),
      ),
    ),
    ['candidate: `own unit`, in a role held everywhere and in no group'],
  );
});

test('DEC-60: `group`, the old name of `own unit`, still reads the same', () => {
  const matrix = (scope: string) =>
    `| Action | company | candidate | Acts on |\n|---|---|---|---|\n| Publish a post | ${scope} | own | \`job_posts\` |`;
  const edges = (scope: string) =>
    scoped(
      matrix(scope),
      '| `job_posts` | `posts_rls` | company | Its rule | Company (company_id) · person (author_id) |',
      '\n## Roles\n\n| Role | Held in |\n|---|---|\n| company | Company |\n| candidate | everywhere |\n',
    )
      .views.security.edges.filter((e) => e.to === 'action:Publish a post')
      .map((e) => [e.from, e.label]);
  assert.deepEqual(edges('group'), edges('own unit'));
  assert.ok(edges('group').some(([, label]) => label === 'own unit'));
});
