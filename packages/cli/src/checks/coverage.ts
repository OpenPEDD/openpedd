// pedd check, `coverage`: what a development changed and nobody looked at, and where it came from: warnings (DEC-75).
import type { Spec } from '@openpedd/reader';
import type { Affected } from '../affected.js';
import type { Check, Context, Finding } from './index.js';

/** The most names one line says before it counts the rest. */
const NAMED = 5;
const list = (names: string[]) => `${names.slice(0, NAMED).join(', ')}${names.length > NAMED ? ` and ${names.length - NAMED} more` : ''}`;

function coverageCheck(_model: Spec, { affected }: Context) {
  const warnings: Finding[] = [];
  if (!affected) return { failures: [], warnings };
  const { impact, developments, behind }: Affected = affected;
  for (const e of impact.changed) {
    const left = impact.toReview.filter((x) => x.because.includes(e.key));
    if (left.length)
      warnings.push({
        path: e.path,
        line: e.kind === 'removed' ? undefined : e.line,
        message: `${e.key} ${e.kind === 'removed' ? 'is gone' : 'changed'}, and what uses it was not looked at: ${list(left.map((x) => (x.key.includes(':') ? x.name : x.key)))}: change it, or say why it has no impact (pedd affected, DEC-75)`,
      });
  }
  for (const n of impact.notes) warnings.push({ path: developments[0]?.path ?? 'spec/changes', message: `${n} (DEC-75)` });
  for (const c of behind)
    warnings.push({ path: 'spec', message: `the base moved: ${c.mine} here and ${c.theirs} there cross: bring the base in and read both (DEC-75)` });
  if (impact.changed.length && !developments.length)
    warnings.push({
      path: 'spec/changes',
      message: 'this branch changes the definition and holds no development: `pedd branch change` opens one (DEC-75)',
    });
  for (const d of developments.filter((x) => !x.origin))
    warnings.push({ path: d.path, message: `${d.id} says no origin: the request, the issue or who asked for it (DEC-75)` });
  return { failures: [], warnings };
}

export const coverage: Check = {
  name: 'coverage',
  summary: 'what uses something that changed and nobody looked at, and a development with no origin: warnings (DEC-75)',
  run: coverageCheck,
};
