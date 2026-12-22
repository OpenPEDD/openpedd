// pedd check, `loose`: nothing stands alone (RULE-27): fails on each loose item the change adds or touches, lists the rest.
import type { Loose, Spec } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

/** The key of a loose item that stays the same when only its line moves. */
export const looseKey = (l: Loose): string => `${l.view}|${l.kind}|${l.id}|${l.at}|${l.message}`;

/**
 * RULE-27, F3: a loose item fails when the change adds it (it is not among the base's) or touches it
 * (its file changed); the rest is pressure, like a document over budget that did not grow.
 * Without a base to compare with, every loose item is the change's.
 */
function looseCheck(_model: Spec, { loose }: Context) {
  const failures: Finding[] = [],
    warnings: Finding[] = [];
  if (!loose) return { failures, warnings };
  const old = loose.base ? new Set(loose.base.map(looseKey)) : null;
  for (const l of loose.now) {
    // An item on another change branch (`feat/x:spec/…`) is that change's, never this one's.
    const other = /^[^:/][^:]*:/.test(l.at);
    const file = l.at.replace(/^[^:]+:/, '').split('#')[0];
    const item = {
      path: file,
      line: l.line,
      message: `${l.says === l.id ? `\`${l.id}\`` : `"${l.says}" (${l.id})`} ${l.message} · ${l.view}`,
      loose: l,
    };
    const touched = !other && (!old?.has(looseKey(l)) || loose.changed?.has(file));
    (touched ? failures : warnings).push(item);
  }
  return { failures, warnings };
}

export const loose: Check = {
  name: 'loose',
  summary: 'nothing stands alone (RULE-27): fails on each loose item the change adds or touches, lists the rest',
  run: looseCheck,
};
