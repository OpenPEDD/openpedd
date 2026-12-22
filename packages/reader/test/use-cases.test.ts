import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { flowForm, readSpec, readUseCases, sizeChange, sizeOf, viewData } from '../dist/index.js';

const prd = (steps: string[], more = '', name = 'Sell a box') =>
  `---\nstatus: draft\n---\n# Sales\n\n## Flows\n\n### F1 · ${name}\n\n| Step | Role | Does |\n|---|---|---|\n${steps.map((s, i) => `| ${i + 1} | Seller | ${s} |`).join('\n')}\n${more}`;
const paths = (...p: string[]) =>
  `\n### Alternate flows\n\n| Flow | From | What changes | Ends in |\n|---|---|---|---|\n${p.map((x) => `| Alternate · ${x} | F1.2 | ${x} | F1.3 |`).join('\n')}\n`;
const SEQ = '\n#### Sequence\n\n```mermaid\nsequenceDiagram\n  App->>Bank: charge\n```\n';
const read = (files: Record<string, string>) => readUseCases(readSpec(files));
const P = 'spec/modules/sales/prd.md',
  L = 'spec/foundations/use-cases.md';
const list = (...rows: string[]) =>
  `# Use Cases\n\n| UC | Use case | Role | Serves | Module | Size | Sequence |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`;

test('sizeOf: up to 3 is small, 4 to 7 medium, 8 or more large', () => {
  assert.deepEqual([1, 3, 4, 7, 8, 13].map(sizeOf), ['small', 'small', 'medium', 'medium', 'large', 'large']);
});

test('with no list, the flows of the PRDs are the use cases, and nothing is asked (DEC-59)', () => {
  const r = read({ [P]: prd(['Picks', 'Pays', 'Prints'], paths('On credit')) });
  assert.equal(r.listed, false);
  assert.deepEqual(r.findings, []);
  assert.deepEqual(
    r.useCases.map((u) => [u.name, u.steps.length, u.paths.length, u.size, u.points]),
    [['Sell a box', 3, 1, 'medium', 2]],
  );
});

test('a sequence adds one point; a retired PRD counts nothing', () => {
  assert.equal(read({ [P]: prd(['Picks', 'Pays'], SEQ) }).points, 2);
  assert.equal(read({ [P]: prd(['Picks', 'Pays'], SEQ).replace('draft', 'deprecated') }).points, 0);
});

test('before its PRD a use case has the size expected; after, the one counted', () => {
  const row = list('| UC-01 | Sell a box | Seller | PRC-01 | sales | large | yes |');
  const before = read({ [L]: row });
  assert.deepEqual([before.useCases[0].sized, before.points], ['expected', 4]);
  const after = read({ [L]: row, [P]: prd(['Picks', 'Pays']) });
  assert.deepEqual([after.useCases.length, after.useCases[0].sized, after.points], [1, 'counted', 2], 'its sequence counts before it is drawn');
  assert.match(after.findings.map((f) => f.message).join(), /needs a sequence/);
  assert.deepEqual(
    read({ [L]: row, [P]: prd(['Picks', 'Pays'], SEQ) }).findings.filter((f) => /sequence/.test(f.message)),
    [],
  );
});

test('the list against the flows, the roles, the processes and the modules', () => {
  const r = read({
    [L]: list('| UC-01 | Sell boxes | Seller | PRC-09 | sales | small | |', '| UC-01 | Close the day | Boss | | stock | | |'),
    [P]: prd(['Picks']),
    'spec/foundations/roles-and-permissions.md': '---\ntitle: Roles & Permissions\n---\n\n| Role | Answers for |\n|---|---|\n| Seller | Sales |\n',
    'spec/foundations/business-map/processes.md': '## Processes\n\n| PRC | Process | Module |\n|---|---|---|\n| PRC-01 | Sell | sales |\n',
  });
  const says = (kind: string) =>
    r.findings
      .filter((f) => f.kind === kind)
      .map((f) => f.message)
      .join('\n');
  for (const x of [/has the ID of another/, /serves PRC-09/, /role Boss/, /module stock/]) assert.match(says('contradiction'), x);
  for (const x of [
    /"Sell boxes" \(UC-01\) has no flow/,
    /does not say what it serves: .*, the size expected/,
    /"Sell a box" \(F1\) is a flow the list/,
    /\(PRC-01\) goes to sales and no use case/,
  ])
    assert.match(says('missing'), x);
});

test('it may serve an entity, a rule or an objective; with no module cut yet, none is asked', () => {
  const r = read({
    [L]: list(
      '| UC-01 | Add a client | Seller | ENT-02 | | small | |',
      '| UC-02 | See the month | Owner | OBJ-01 · RULE-03 | | small | |',
      '| UC-03 | Print | Seller | | | small | |',
    ),
  });
  assert.deepEqual(
    r.useCases.map((u) => u.serves),
    [['ENT-02'], ['OBJ-01', 'RULE-03'], []],
  );
  assert.deepEqual(
    r.findings.map((f) => f.id),
    ['UC-03'],
  );
});

test('one step is a click, and over 12 steps and paths it is two', () => {
  const of = (n: number) =>
    read({ [L]: list('| UC-01 | Sell a box | Seller | PRC-01 | sales | small | |'), [P]: prd(Array.from({ length: n }, (_, i) => `Does ${i}`)) })
      .findings.map((f) => f.message)
      .join();
  assert.match(of(1), /a click/);
  assert.match(of(13), /two use cases/);
  assert.equal(of(12), '');
});

test('sizeChange: only what is added, changed or removed, one point at least', () => {
  const base = read({ [P]: prd(['Picks', 'Weighs', 'Pays', 'Prints', 'Files'], paths('On credit')) });
  const now = (steps: string[], more = paths('On credit'), name?: string) => sizeChange(base, read({ [P]: prd(steps, more, name) }));
  assert.equal(now(['Picks', 'Weighs', 'Pays', 'Prints', 'Files']).points, 0);
  assert.equal(now(['Picks', 'Weighs', 'Pays', 'Prints', 'Files'], paths('On credit'), 'Sell').points, 0, 'a new name is no work');
  const one = now(['Picks', 'Weighs', 'Tags', 'Pays', 'Prints', 'Files']).changes[0];
  assert.deepEqual([one.change, one.pieces, one.points], ['changed', 1, 1], 'a step in the middle renumbers the rest and counts alone');
  assert.equal(now(['Picks', 'Weighs', 'Pays', 'Prints']).points, 1, 'a step taken away');
  assert.equal(now(['A', 'B', 'C', 'D', 'Files']).points, 2);
  assert.equal(now(['Picks', 'Weighs', 'Pays', 'Prints', 'Files'], paths('On credit') + '\n').points, 0);
  assert.deepEqual(
    sizeChange(base, read({})).changes.map((c) => [c.change, c.points]),
    [['removed', 1]],
  );
  assert.deepEqual(
    sizeChange(read({}), base).changes.map((c) => [c.change, c.points]),
    [['added', 2]],
  );
});

test('sizeChange: a sequence drawn for the first time, or changed, is one more', () => {
  const steps = ['Picks', 'Pays'],
    plain = read({ [P]: prd(steps) }),
    drawn = read({ [P]: prd(steps, SEQ) });
  assert.equal(sizeChange(plain, drawn).points, 2);
  assert.equal(sizeChange(drawn, drawn).points, 0);
  assert.equal(sizeChange(drawn, read({ [P]: prd(steps, SEQ.replace('charge', 'refund')) })).points, 2);
});

/** The example of `spec/modules/README.md`, as a project would write it. */
const FORM = readFileSync(new URL('../../../spec/modules/README.md', import.meta.url), 'utf8')
  .match(/```markdown\r?\n([\s\S]*?)```/)![1]
  .replace(/\r/g, '');
const formed = (x: string) => `---\nstatus: draft\n---\n# Sales\n\n## Flows\n\n${x}\n`;

test('a use case in its form: the fields, and each path with its own steps and end', () => {
  const form = flowForm(FORM)!;
  assert.deepEqual(
    [form.goal, form.primary, form.secondary, form.end?.how],
    ['The client takes the goods today and pays later', 'Seller', 'None', 'success'],
  );
  assert.deepEqual(
    form.paths.map((p) => [p.id, p.kind, p.step, p.steps.map((s) => s.n).join(), p.end?.how, p.end?.step]),
    [
      ['1a', 'alternate', '1', '1a1,1a2', 'returns', '2'],
      ['3a', 'exception', '3', '3a1,3a2', 'failure', null],
    ],
  );
  assert.equal(form.variations.length, 1);
  const r = read({ [P]: formed(FORM) });
  assert.deepEqual(r.findings, [], 'the example lacks nothing');
  assert.deepEqual(
    r.useCases.map((u) => [u.steps.length, u.paths.length, u.points]),
    [[4, 2, 2]],
    'a path counts one, whatever its steps',
  );
  assert.equal(
    flowForm('### F1 · Sell\n\n| Step | Role | Does |\n|---|---|---|\n| 1 | Seller | Picks |\n'),
    null,
    'a flow written before has no form',
  );
});

test('a use case in its form says what it lacks and what contradicts it', () => {
  const says = (x: string, more = {}) =>
    read({ [P]: formed(x), ...more })
      .findings.map((f) => `${f.kind}: ${f.message}`)
      .join('\n');
  assert.match(
    says(FORM.replace(/\| Goal .*\n/, '').replace('| Secondary actors | None |', '| Secondary actors | — |')),
    /missing: .*does not say its goal, its secondary actors/,
  );
  assert.match(says(FORM.replace('Ends in failure: nothing is stored.', '')), /does not say, of 3a, how it ends/);
  assert.match(says(FORM.replace('Exception 3a', 'Alternative 3a')), /3a, which ends in failure: it is an exception/);
  assert.match(says(FORM.replace('Exception 3a', 'Exception 1a')), /contradiction: .*two paths 1a/);
  assert.match(
    says(FORM, {
      'spec/foundations/roles-and-permissions.md': '---\ntitle: Roles & Permissions\n---\n\n| Role | Answers for |\n|---|---|\n| Owner | All |\n',
    }),
    /contradiction: .*primary actor Seller/,
  );
});

test('sizeChange: rewriting a flow in the form is no work; a step added to an exception is', () => {
  const old = `### F1 · Sell on credit\n\n${FORM.match(/\| Step[\s\S]*?\n\n/)![0]}| Flow | From | If | What changes | Ends in |\n|---|---|---|---|---|\n| Alternate | F1.1 | The client is new | Writes it | F1.2 |\n| Exception | F1.3 | The sale goes over the client's limit | Says so | Nothing stored |\n`;
  const before = read({ [P]: formed(old) }),
    now = read({ [P]: formed(FORM) });
  assert.equal(before.points, now.points);
  assert.equal(sizeChange(before, now).points, 0);
  const longer = read({
    [P]: formed(FORM.replace('| 3a2 | Seller | Leaves the sale |', '| 3a2 | Seller | Leaves the sale |\n| 3a3 | System | Tells the owner |')),
  });
  assert.deepEqual(
    sizeChange(now, longer).changes.map((c) => [c.pieces, c.points]),
    [[1, 1]],
  );
});

test('the views draw each path with its steps, and say a step that does not exist', async () => {
  const { build } = await import('../dist/views/use-cases.js');
  const drawn = build(readSpec({ [P]: formed(FORM) }), {}).view;
  const { views } = viewData(readSpec({ [P]: formed(FORM) }));
  const edges = views.prd.edges.map((e) => `${e.from}>${e.to}`);
  for (const e of ['sales:F1.1>sales:F1.1a', 'sales:F1.1a>sales:F1.1a1', 'sales:F1.1a2>sales:F1.2', 'sales:F1.3>sales:F1.3a'])
    assert.ok(edges.includes(e), e);
  assert.deepEqual(
    drawn.edges.filter((e) => e.type === '«extend»').map((e) => e.label),
    ['at F1.1', 'at F1.3'],
  );
  assert.ok(!drawn.nodes.some((n) => n.label === 'None'));
  assert.match(
    viewData(readSpec({ [P]: formed(FORM.replace('Returns to step 2', 'Returns to step 9')) }))
      .loose.map((l) => l.message)
      .join(),
    /returns to `F1.9`/,
  );
});
