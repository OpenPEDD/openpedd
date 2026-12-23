// readChecklist · startChecklist: what a development has to define, item by item, and its next step (ARCH-37).
// It is the items table of `changes/<DEV>/definition.md` (ARCH-18): a row is of the item its first cell names,
// alone or followed by `:` and a detail. Any other row is a detail of its own, and only counts as open or not.
import type { Text } from '../markdown.js';
import { body, clean, headings, tables } from '../markdown.js';
import { DERIVATIONS, type Derivation } from './derivations.js';
import { ITEMS, type Item, type ItemPart } from './items.js';

/** An item of a checklist. `settled`: its state closes it, and what was answered, or why it is not needed, is written. */
export interface ChecklistItem extends Item {
  state: string;
  answer: string;
  settled: boolean;
}
export interface Checklist {
  /** The items it lists, in the order they open. */
  items: ChecklistItem[];
  /** The rows still open that name no item. */
  others: string[];
  /** The first step whose item is open. Those of Architecture wait for the other three parts. */
  next: Derivation | null;
  /** The parts that are not settled and keep Architecture closed. */
  waitsFor: ItemPart[];
  /** The items of Architecture answered while another part was open: to look at again. */
  early: string[];
}

/** The states that close an item. `not applicable` and `deferred` say why, and who decides it. */
export const SETTLED_STATES = ['answered', 'assumed', 'deferred', 'not applicable'];
const BY_NAME = new Map(ITEMS.map((i) => [i.name.toLowerCase(), i]));
const PARTS: ItemPart[] = ['Business', 'Domain', 'Product'];

/** The order the steps open in: Architecture last, since it is researched knowing all the rest. */
const partOf = new Map(ITEMS.map((i) => [i.key, i.part]));
const STEPS = [
  ...DERIVATIONS.filter((d) => partOf.get(d.completes) !== 'Architecture'),
  ...DERIVATIONS.filter((d) => partOf.get(d.completes) === 'Architecture'),
];

/** The checklist of a development, from the text of its `definition.md`; null when it lists no item. */
export function readChecklist(text: Text): Checklist | null {
  const found = new Map<string, ChecklistItem>();
  const others: string[] = [];
  for (const t of tables(body(text))) {
    const at = t.header.map((h) => clean(h).toLowerCase());
    const [item, state] = [at.indexOf('item'), at.indexOf('state')];
    if (item < 0 || state < 0) continue;
    for (const r of t.rows) {
      const name = clean(r[item]);
      if (!name) continue;
      const answer = clean(r[state + 1]).replace(/^[—–-]$/, '');
      const says = clean(r[state]).toLowerCase();
      const known = BY_NAME.get(name.split(':')[0].trim().toLowerCase());
      if (!known) {
        if (says === 'missing') others.push(name);
        continue;
      }
      const row = { ...known, state: says || 'missing', answer, settled: SETTLED_STATES.includes(says) && !!answer };
      const before = found.get(known.key);
      // With several rows, one open leaves the item open.
      if (!before || (before.settled && !row.settled)) found.set(known.key, row);
    }
  }
  if (!found.size) return null;
  const items = ITEMS.flatMap((i) => found.get(i.key) ?? []);
  const open = new Set(items.filter((i) => !i.settled).map((i) => i.key));
  const waitsFor = PARTS.filter((p) => items.some((i) => i.part === p && !i.settled));
  return {
    items,
    others,
    next: STEPS.find((d) => open.has(d.completes)) ?? null,
    waitsFor,
    early: waitsFor.length ? items.filter((i) => i.part === 'Architecture' && ['answered', 'assumed'].includes(i.state)).map((i) => i.name) : [],
  };
}

/**
 * The same text with every item to define, each `missing`: in its items table when that is empty, or in a
 * `## Checklist` before its first section. Whoever defines takes out of the way what the development does not
 * touch, as `not applicable` with its reason. A text that already lists items is given back as it is.
 */
export function startChecklist(text: string): string {
  if (readChecklist(text)) return text;
  const rows = ITEMS.map((i) => `| ${i.name} | missing | |`);
  const lines = text.split('\n');
  const empty = lines.findIndex((l, n) => /^\|\s*Item\s*\|\s*State\s*\|/i.test(l) && /^\|[\s:|-]+\|$/.test(lines[n + 1]?.trim() ?? ''));
  if (empty >= 0 && !lines[empty + 2]?.startsWith('|')) {
    const columns = lines[empty].split('|').length - 2;
    lines.splice(empty + 2, 0, ...rows.map((r) => r + ' |'.repeat(Math.max(0, columns - 3))));
    return lines.join('\n');
  }
  const table = ['## Checklist', '', '| Item | State | Answer |', '|---|---|---|', ...rows, ''];
  const first = headings(text).find((h) => h.level === 2);
  if (first) lines.splice(first.line - 1, 0, ...table);
  else lines.push(...(lines.at(-1) ? [''] : []), ...table);
  return lines.join('\n');
}
