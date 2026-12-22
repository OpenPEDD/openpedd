// `pedd compare`: the definition against the code, item by item (DEC-76).
import type { ItemCompared } from '@openpedd/reader';
import { COMPARISONS, ITEMS, readComparison, readSpec } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { affectedBy } from '../affected.js';
import { UsageError } from '../lib/errors.js';
import { readWorkspace } from '../lib/workspace.js';
import { codeFiles, viewSources } from '../sources.js';
import type { Command, Io } from './command.js';
import { green, options, projectRoot, yellow } from './command.js';

const RESOLVE: Record<string, string> = {
  undocumented: 'in the code and not written: write it, or take it out of the code',
  'missing in the code': 'written and not in the code: build it, or take it out of the definition',
  different: 'they differ: correct the one that is wrong',
};

/** One line per table with the columns it says it of; anything else, one line each with where it is. */
function grouped(rows: ItemCompared[]): string[] {
  const lines = new Map<string, string[]>();
  for (const r of rows) {
    const [, entity = '', table = '', column = ''] = r.what.match(/^(?:(ENT-\d+) · )?(?:([\w]+)\.)?(.+)$/) ?? [];
    const key = r.at ? `${r.what} · ${r.at}` : entity || table ? [entity, table].filter(Boolean).join(' · ') : r.what;
    const names = lines.get(key) ?? lines.set(key, []).get(key)!;
    if (!r.at && (entity || table)) names.push(column);
  }
  return [...lines].map(([k, names]) => (names.length ? `${k}: ${names.join(', ')}` : k));
}

function compare(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['item', 'against', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const files = readFiles(root);
  const model = readSpec(files, { root: ws.spec });
  const asked = opts.item?.split(',');
  const wrong = asked?.find((k) => !ITEMS.some((i) => i.key === k));
  if (wrong) throw new UsageError(`${wrong} is no item: ${ITEMS.map((i) => i.key).join(', ')}`);
  let keys = asked ?? COMPARISONS.map((c) => c.item);
  if (opts.against) {
    const a = affectedBy(root, ws, opts.against, model);
    if (!a) throw new UsageError(`${opts.against} is not a commit this branch comes from.`);
    const touched = new Set(a.impact.items.filter((i) => i.state !== 'no impact').map((i) => i.key));
    keys = keys.filter((k) => touched.has(k));
  }
  const rows = readComparison(model, viewSources(root, ws, files), codeFiles(root)).filter((r) => keys.includes(r.item));
  if (opts.json) {
    out(JSON.stringify({ items: COMPARISONS.filter((c) => keys.includes(c.item)), compared: rows }, null, 2));
    return 0;
  }
  for (const c of ITEMS.flatMap((i) => COMPARISONS.filter((x) => x.item === i.key && keys.includes(i.key)))) {
    const mine = rows.filter((r) => r.item === c.item);
    const off = mine.filter((r) => r.answer in RESOLVE);
    const name = ITEMS.find((i) => i.key === c.item)!.name;
    const count = mine.length
      ? off.length
        ? yellow(`${off.length} of ${mine.length} differ`)
        : green(`${mine.length} compared, none differs`)
      : 'nothing read alone';
    out(`${name} · ${count}`);
    for (const [answer, how] of Object.entries(RESOLVE)) {
      const these = off.filter((r) => r.answer === answer);
      if (!these.length) continue;
      out(`  ${answer}: ${how}`);
      for (const line of grouped(these)) out(`    ${line}`);
    }
    if (c.agent) out(`  An agent reads: ${c.agent.charAt(0).toLowerCase()}${c.agent.slice(1)}`);
    if (c.person) out(`  A person: ${c.person.charAt(0).toLowerCase()}${c.person.slice(1)}`);
  }
  return 0;
}

export const compareCommand: Command = {
  name: 'compare',
  usage: `  pedd compare [--item <item>,…] [--against <ref>] [--root <dir>] [--json]
      The definition against the code: tables, actions, routes and the names of the keys, each as current,
      different, missing in the code or undocumented; and what an agent reads or a person confirms of the rest.
      --against: only the items this branch touched. It says, and never fails nor changes either side.`,
  run: compare,
};
