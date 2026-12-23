// `pedd status`: where the definition stands, item by item, what comes next, and each requirement's (TRC F1);
// and with a development, what that one has left to define (ARCH-37).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Derivation, ItemPart, ItemRead, Spec } from '@openpedd/reader';
import { DELIVERIES, DERIVATIONS, isChangeId, readChecklist, readItems, readSpec, startChecklist } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { readTests } from '../checks/index.js';
import { UsageError } from '../lib/errors.js';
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

const PARTS: ItemPart[] = ['Business', 'Domain', 'Product', 'Architecture'];
/** Said when the next step is the first of Architecture. */
const RESEARCH = '  Architecture opens: /architect-research turns what is defined into needs, researches the options and recommends';
const nextLine = (d: Derivation) => `Next: ${d.name} · ${d.decides.toLowerCase()}`;

/** What a development has left to define, and its next step (ARCH-37). */
function development(id: string, path: string, { json, write }: { json?: boolean; write?: boolean }, out: Io['out']): number {
  if (!existsSync(path)) throw new UsageError(`${id} has no definition.md here: is this its branch?`);
  const raw = readFileSync(path, 'utf8');
  const text = raw.replace(/\r\n/g, '\n');
  const started = write ? startChecklist(text) : text;
  if (started !== text) writeFileSync(path, raw.includes('\r\n') ? started.replace(/\n/g, '\r\n') : started);
  const list = readChecklist(started);
  if (json) {
    out(JSON.stringify(list, null, 2));
    return 0;
  }
  if (!list) throw new UsageError(`${id} lists no item to define yet: pedd status ${id} --write adds them all`);
  out(`${id} · ${list.items.filter((i) => i.settled).length} of ${list.items.length} items settled`);
  for (const part of PARTS) {
    const items = list.items.filter((i) => i.part === part);
    if (!items.length) continue;
    const waits =
      part === 'Architecture' && list.waitsFor.length
        ? ` · opens once ${list.waitsFor.join(' and ')} ${list.waitsFor.length > 1 ? 'are' : 'is'} settled`
        : '';
    out(`\n${part}${waits}`);
    for (const i of items) {
      const says = i.answer.length > 80 ? `${i.answer.slice(0, 79)}…` : i.answer || (i.state === 'missing' ? '' : 'nothing written: still open');
      out(`  ${i.settled ? green('✓') : yellow('○')} ${i.name.padEnd(24)}${i.state}${says ? ` · ${says}` : ''}`);
    }
  }
  if (list.others.length) out(`\nAlso open: ${list.others.join(' · ')}`);
  if (list.early.length) out(yellow(`\n! Answered before the rest was: ${list.early.join(', ')}. Look at it again when Architecture opens`));
  // In the order they are to be done: Architecture last, the PRD of a development before it.
  const open = list.items.filter((i) => !i.settled);
  const left = [...open.filter((i) => i.part !== 'Architecture'), ...open.filter((i) => i.part === 'Architecture')];
  out('');
  if (!list.next) {
    out(green(`✓ Every item is settled${list.others.length ? ', but what is also open' : ''}. What is left is that a person confirms it`));
    return 0;
  }
  out(`Missing (${left.length}): ${left.map((i) => i.name).join(', ')}`);
  out(nextLine(list.next));
  out(`  ${list.next.confirms} confirms it`);
  if (left[0].part === 'Architecture') out(RESEARCH);
  return 0;
}

function status(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['root'], ['json', 'write']);
  const [id, more] = rest;
  if (more || (id && !isChangeId(id)) || (opts.write && !id)) throw new UsageError('pedd status, or pedd status DEV-nnn [--write]');
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  if (id) return development(id, join(root, ws.spec, 'changes', id, 'definition.md'), opts, out);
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
  for (const part of PARTS) {
    out(`\n${part}`);
    for (const i of items.filter((x) => x.part === part)) out(`  ${mark(i)} ${i.name.padEnd(24)}${says(i)}`);
  }
  out('');
  if (next) {
    const delivery = DELIVERIES.find((d) => d.n === next.delivery);
    out(nextLine(next));
    out(
      `  ${next.confirms} confirms it${delivery ? ` · for the ${delivery.name}, which unlocks ${delivery.unlocks.toLowerCase()}` : ' · with each module'}`,
    );
    if (next.key === 'system-design') out(RESEARCH);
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
      criterion named by a test. It says what is written, never whether it is right.
  pedd status DEV-nnn [--write] [--root <dir>] [--json]
      What that development has left to define: each item of its definition.md with its state, what is missing
      and the next step. Architecture opens last. --write adds every item to one that lists none.`,
  run: status,
};
