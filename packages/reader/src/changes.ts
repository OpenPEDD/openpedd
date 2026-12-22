// nextChangeId: the next `DEV-nnn` (ARCH-21, numbering). `CHG-nnn`, the code before DEC-60, still reads,
// and both share one sequence: after `CHG-065` comes `DEV-066`.
//
// The highest ID found, plus one. What counts as found:
//   - a path under `changes/<DEV>/` or `changes/archive/<DEV>/`, on the base or on any change branch;
//   - the `change` field of each line of `history.jsonl`;
//   - an ID given as is (`DEV-031`), such as one that clashed at the last try.

import type { Files } from './spec.js';
import { readHistory, toFiles } from './spec.js';

/** Where change IDs are found: a files map, a history.jsonl text or an ID, or a list of those. */
export type ChangeSource = Files | string | Iterable<ChangeSource> | null | undefined;

const ID = /^(?:DEV|CHG)-(\d+)$/;
const IN_PATH = /(?:^|\/)changes\/(?:archive\/)?((?:DEV|CHG)-\d+)(?:\/|$)/;

/** Whether a text is the code of a development: `DEV-nnn`, or `CHG-nnn` as written before DEC-60. */
export const isChangeId = (s: unknown): boolean => typeof s === 'string' && ID.test(s);

/** Every change ID in one source: a files map (path → text), a history.jsonl text, a list of paths or IDs. */
export function changeIds(source: ChangeSource): Set<string> {
  const out = new Set<string>();
  const take = (s: unknown) => {
    const id = String(s).match(ID)?.[0] || String(s).match(IN_PATH)?.[1];
    if (id) out.add(id);
  };
  if (source == null) return out;
  if (typeof source === 'string') {
    if (source.trim().startsWith('{'))
      for (const h of readHistory(source)) {
        if (h.change) take(h.change);
      }
    else take(source);
  } else if (Array.isArray(source) || source instanceof Set) {
    for (const s of source as Iterable<ChangeSource>) for (const id of changeIds(s)) out.add(id);
  } else {
    for (const [path, text] of toFiles(source as Files)) {
      take(path);
      if (path.endsWith('history.jsonl')) for (const h of readHistory(text)) if (h.change) take(h.change);
    }
  }
  return out;
}

/**
 * The next change ID after every one found in the sources.
 *
 *   nextChangeId(baseFiles, branchPaths, ['CHG-031'])  →  'DEV-032'
 */
export function nextChangeId(...sources: ChangeSource[]): string {
  let max = 0;
  for (const s of sources) for (const id of changeIds(s)) max = Math.max(max, Number(id.match(ID)![1]));
  return `DEV-${String(max + 1).padStart(3, '0')}`;
}
