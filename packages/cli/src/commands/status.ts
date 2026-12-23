// `pedd status`: where the definition stands, item by item, what comes next, and each requirement's (TRC F1).
import type { ItemRead, Spec } from '@openpedd/reader';
import { DELIVERIES, DERIVATIONS, readItems, readSpec } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { readTests } from '../checks/index.js';
import { readWorkspace } from '../lib/workspace.js';
import { heldInCode } from '../sources.js';
import type { Command, Io } from './command.js';
import { green, options, projectRoot, yellow } from './command.js';

/** The first derivation whose sources are there and whose item is not written. */
export function nextStep(items: ItemRead[]) {
  const written = new Set(items.filter((i) => i.written !== false).map((i) => i.key));
  return DERIVATIONS.find((d) => !written.has(d.completes) && d.uses.every((k) => written.has(k))) ?? null;
}

/** Each requirement, with how many of its criteria a test names. */
function requirementsOf(model: Spec, tests: string[]) {
  const named = new Set(tests.flatMap((t) => t.match(/\bN?FR-[A-Z]{2,6}-\d+\.AC\d+\b/g) ?? []));
  return model.requirements.map((r) => {
    const criteria = r.criteria.map((c) => (c.includes('.') ? c : `${r.id}.${c}`));
    return { id: r.id, prd: r.prd, status: r.status, criteria: criteria.length, tested: criteria.filter((c) => named.has(c)).length };
  });
}

function status(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['root'], ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const model = readSpec(readFiles(root), { root: ws.spec });
  const items = readItems(model, { inCode: heldInCode(root, ws) });
  const next = nextStep(items);
  const requirements = requirementsOf(model, readTests(root) ?? []);
  if (opts.json) {
    out(JSON.stringify({ items, next, requirements }, null, 2));
    return 0;
  }
  const own = items.filter((i) => !i.record);
  out(`Definition · ${own.filter((i) => i.written).length} of ${own.length} items written`);
  const mark = (i: ItemRead) => (i.written ? green('✓') : i.written === null ? '·' : yellow('○'));
  const says = (i: ItemRead) => (i.written ? i.at : i.written === null ? 'only the code, or a person, can tell' : `not written · ${i.at}`);
  for (const part of ['Business', 'Domain', 'Product', 'Architecture']) {
    out(`\n${part}`);
    for (const i of items.filter((x) => x.part === part)) out(`  ${mark(i)} ${i.name.padEnd(24)}${says(i)}`);
  }
  out('');
  if (next) {
    const delivery = DELIVERIES.find((d) => d.n === next.delivery);
    out(`Next: ${next.name} · ${next.decides.toLowerCase()}`);
    out(
      `  ${next.confirms} confirms it${delivery ? ` · for the ${delivery.name}, which unlocks ${delivery.unlocks.toLowerCase()}` : ' · with each module'}`,
    );
  } else out(green('✓ Every item is written. What is left is what a person confirms'));
  if (requirements.length) {
    const by = new Map<string, number>();
    for (const r of requirements) by.set(r.status || 'no status', (by.get(r.status || 'no status') ?? 0) + 1);
    out(`\nRequirements · ${requirements.length}: ${[...by].map(([s, n]) => `${n} ${s}`).join(' · ')}`);
    const without = requirements.filter((r) => r.tested < r.criteria);
    out(`  ${requirements.length - without.length} with a test for every criterion · ${without.length} without`);
  }
  return 0;
}

export const statusCommand: Command = {
  name: 'status',
  usage: `  pedd status [--root <dir>] [--json]
      Where the definition stands: each item written, missing, or held where the spec cannot tell; the next step,
      with what it decides and who confirms it; and the requirements by status, with how many have every
      criterion named by a test. It says what is written, never whether it is right.`,
  run: status,
};
