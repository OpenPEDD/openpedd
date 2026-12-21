import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSpec, viewData } from '../dist/index.js';
import { product } from './views-fixture.ts';

const fm = (t: string) => `---\ntitle: ${t}\ndescription: ${t}\nowner: Kevin\nversion: "1.0"\nupdated: "2026-11-26"\n---\n\n`;
const asIs = `${fm('Business Map · as-is')}# As-is

## Processes

| PRC | Process | Starts with | Roles | Tools | How often | Confirmed by |
|---|---|---|---|---|---|---|
| \`PRC-01\` | Post a job | A new opening | Recruiter | Email | weekly | Ana |

## Rules and regulations

| Rule | Comes from | Processes | Entities |
|---|---|---|---|
| A post closes after 30 days | Company policy | \`PRC-01\` | \`ENT-01\` |
| Every invoice carries the tax ID | Tax office | \`PRC-09\` | \`ENT-02\` |
`;

test('FR-VEW-28.AC1: a business rule naming a process that does not exist is loose; its view is gone (DEC-47)', () => {
  const f: Record<string, string> = { ...product(), 'spec/foundations/business-map/as-is.md': asIs };
  f['spec/foundations/rules/business.md'] =
    `${fm('Business rules')}# Business rules\n\n## RULE-01 · A filled post closes at once\n\nIt applies to \`PRC-01\` and \`ENT-01\`.\n`;
  const d = viewData(readSpec(f));
  assert.equal(d.views.rules, undefined);
  assert.deepEqual(
    d.loose.filter((l) => l.view === 'rules').map((l) => `${l.kind} ${l.says}`),
    ['unknown-process Every invoice carries the tax ID'],
  );
});
