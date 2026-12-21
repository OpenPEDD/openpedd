import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readBusiness, readSpec, viewData } from '../dist/index.js';

const fm = (title: string, more = '') =>
  `---\ntitle: ${title}\ndescription: A\nowner: K\nversion: "1.0"\nupdated: "2026-12-18"\n${more}---\n\n# ${title}\n\n`;

/** A product whose objectives, roles and processes are whole and hold together. */
const whole = (): Record<string, string> => ({
  'spec/foundations/business/context.md': `${fm('Business Context')}## Objectives

| OBJ | Objective | Metric | Target | By | Measured by |
|---|---|---|---|---|---|
| \`OBJ-01\` | Know each day's result | Sales with their cost | 100 % | 2027-03-01 | The day's report |
`,
  'spec/foundations/roles-and-permissions.md': `${fm('Roles & Permissions')}## Roles

| Role | Answers for | Held in |
|---|---|---|
| Seller | Every sale | everywhere |
| Keeper | What leaves the store | everywhere |
`,
  'spec/foundations/business-map/initial-assessment.md': `${fm('Initial Assessment', 'as_of: "2026-11-24"\n')}## Processes

| PRC | Process | Starts with | Roles | Confirmed by |
|---|---|---|---|---|
| \`PRC-01\` | Sell | A buyer asks | Seller | Seller |

## Starting values

| Objective | Value | Measured on | How |
|---|---|---|---|
| \`OBJ-01\` | 38 % | 2026-11-24 | One day's sales |
`,
  'spec/foundations/business-map/processes.md': `${fm('Processes')}## Processes

| PRC | Process | Version | State | Starts with | Responsible | Roles | Result | Objective | Mark | Module | Confirmed by |
|---|---|---|---|---|---|---|---|---|---|---|---|
| \`PRC-01\` | Sell | 1 | current | A buyer asks | Seller | Seller · Keeper · System | A sale with its cost | \`OBJ-01\` | taken | sales | Seller |

### PRC-01 · Sell

| Step | Role | Does | Tool |
|---|---|---|---|
| 1 | Seller | Picks the box | System |
| 2 | Keeper | Hands it over | System |

#### Version 2 · planned · CHG-007

| Field | Value |
|---|---|
| Result | A sale with its cost, and its receipt |

| Step | Role | Does | Tool |
|---|---|---|---|
| 1 | Seller | Picks the box and sends the receipt | System |
`,
});
const of = (files: Record<string, string>) => readBusiness(readSpec(files));
const swap = (path: string, from: string | RegExp, to: string) => {
  const f = whole(),
    t = f[path].replace(from, to);
  assert.notEqual(t, f[path]);
  return { ...f, [path]: t };
};
const P = 'spec/foundations/business-map/processes.md',
  A = 'spec/foundations/business-map/initial-assessment.md',
  G = 'spec/foundations/business/context.md',
  R = 'spec/foundations/roles-and-permissions.md';
const says = (files: Record<string, string>) => of(files).findings.map((x) => `${x.kind}: ${x.message}`);

test('readBusiness: objectives, roles and processes joined, each piece written once (DEC-58)', () => {
  const b = of(whole());
  assert.deepEqual(b.findings, []);
  assert.deepEqual(
    b.objectives.map((o) => [o.id, o.start, o.target, o.by, o.processes]),
    [['OBJ-01', { value: '38 %', measuredOn: '2026-11-24', how: "One day's sales" }, '100 %', '2027-03-01', ['PRC-01']]],
  );
  assert.deepEqual(
    b.roles.map((r) => [r.name, r.responsible, r.participates]),
    [
      ['Seller', ['PRC-01'], []],
      ['Keeper', [], ['PRC-01']],
    ],
  );
  const [p] = b.processes;
  assert.deepEqual([p.version, p.state, p.responsible, p.result, p.steps.length], [1, 'current', ['Seller'], 'A sale with its cost', 2]);
  assert.deepEqual(
    [p.planned!.version, p.planned!.change, p.planned!.fields.result, p.planned!.tables[0].rows.length],
    [2, 'CHG-007', 'A sale with its cost, and its receipt', 1],
  );
});

test('readBusiness: what contradicts itself', () => {
  assert.match(says(swap(P, '| Seller | Seller · Keeper', '| Seller · Keeper | Seller · Keeper')).join(), /contradiction: .*2 responsible roles/);
  assert.match(says(swap(R, /\| Keeper.*\n/, '')).join(), /contradiction: .*names the role Keeper, which Roles does not have/);
  assert.match(says(swap(P, 'Version 2', 'Version 1')).join(), /contradiction: .*plans version 1, and the current one is 1/);
  assert.match(says(swap(P, '| 1 | current', '| 1 | planned')).join(), /contradiction: .*itself planned/);
  assert.match(says({ ...whole(), 'spec/foundations/business-map/to-be.md': '# To-be\n' }).join(), /contradiction: processes.md and to-be.md/);
});

test('readBusiness: who takes part from outside the business is named, and never answers for a process', () => {
  const f = swap(R, '| Keeper | What leaves the store | everywhere |', '| Keeper | What leaves the store | everywhere |\n| Buyer | — | outside |');
  f[P] = f[P].replace('Keeper · System', 'Keeper · Buyer · System');
  assert.deepEqual(says(f), []);
  f[P] = f[P].replace('| Seller | Seller · Keeper', '| Buyer | Seller · Keeper');
  assert.match(says(f).join(), /contradiction: .*answered for by Buyer/);
});

test('readBusiness: what is still to write', () => {
  assert.match(says(swap(P, '| A sale with its cost |', '| — |')).join(), /missing: .*the result it leaves/);
  assert.match(says(swap(P, ' · CHG-007', '')).join(), /missing: .*does not name the development/);
  assert.match(says(swap(G, '| 100 %', '|  ')).join(), /missing: .*has no target/);
  assert.match(says(swap(A, /\| `OBJ-01`.*\n/, '')).join(), /missing: .*no starting value/);
  assert.match(says(swap(A, /as_of.*\n/, '')).join(), /missing: .*date it describes/);
  assert.match(
    says(
      swap(
        R,
        '| Keeper | What leaves the store | everywhere |',
        '| Keeper | What leaves the store | everywhere |\n| Driver | The trips | everywhere |',
      ),
    ).join(),
    /missing: .*Driver takes part in no process/,
  );
  const twins = swap(
    R,
    '| Keeper | What leaves the store | everywhere |',
    '| Keeper | What leaves the store | everywhere |\n| Porter | The boxes | everywhere |',
  );
  twins[P] = twins[P].replace('Keeper · System', 'Keeper · Porter · System');
  assert.match(says(twins).join(), /missing: the roles Keeper and Porter do exactly the same/);
  const bare = whole();
  bare[P] = bare[P].slice(0, bare[P].indexOf('### PRC-01'));
  assert.match(says(bare).join(), /missing: .*is done by 2 roles and has no steps/);
});

test('readBusiness: an assessment that does not apply asks for no starting value, and says why', () => {
  const f = whole();
  f[A] = `${fm('Initial Assessment')}**Not applicable:** the business is born with the project.\n`;
  assert.deepEqual(says(f), []);
  assert.equal(readSpec(f).businessMap!.asIs!.notApplicable, 'the business is born with the project.');
  f[A] = `${fm('Initial Assessment')}**Not applicable.**\n`;
  assert.match(says(f).join(), /does not say why/);
});

test('readBusiness: a project from before reads, and is asked for nothing new', () => {
  const b = of({
    'spec/foundations/business/context.md': `${fm('Business Context')}| Metric | Baseline | Target | Review date | Measured by |\n|---|---|---|---|---|\n| Boxes with cost | 38 % | 100 % | 2027-03-01 | The day |\n`,
    'spec/foundations/business-map/as-is.md': `${fm('As-is')}## Processes\n\n| ID | Process | Starts with | Roles |\n|---|---|---|---|\n| \`PRC-01\` | Sell | A buyer asks | Seller |\n`,
    'spec/foundations/business-map/to-be.md': `${fm('To-be')}## People\n\n| Role | Does |\n|---|---|\n| Seller | Sells |\n\n## Processes\n\n| ID | Process | Mark | Module | Roles |\n|---|---|---|---|---|\n| \`PRC-01\` | Sell | taken | sales | Seller · System |\n`,
  });
  assert.deepEqual(b.findings, []);
  assert.deepEqual(
    b.objectives.map((o) => [o.id, o.start!.value, o.target]),
    [[null, '38 %', '100 %']],
  );
  assert.deepEqual(
    b.roles.map((r) => [r.name, r.answersFor, r.participates]),
    [['Seller', 'Sells', ['PRC-01']]],
  );
  assert.equal(b.processes[0].startsWith, 'A buyer asks');
});

test('the views read the new names: no mark is asked of a process born with the project; the planned version is drawn apart', () => {
  const f = whole();
  f[P] = f[P].replace(
    '\n### PRC-01',
    '| `PRC-02` | Refund | 1 | planned | A return | Seller | Seller | The money back | `OBJ-01` | — | sales | Seller |\n\n### PRC-01',
  );
  const v = viewData(readSpec(f), {});
  const loose = JSON.stringify(v.loose);
  assert.ok(!/no-mark/.test(loose), loose);
  assert.ok(!/OBJ-01/.test(loose), loose);
  assert.match(JSON.stringify(v), /planned:PRC-01/);
});
