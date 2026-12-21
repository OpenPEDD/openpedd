// pedd check, `criteria`: each criterion of a requirement being built or later has a test named with its ID (DEC-48).
import type { Spec } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

/** A requirement from here on has code, so each of its criteria needs its test. */
const BUILT = ['building', 'in_review', 'accepted', 'changing', 'live'];

function criteriaCheck(model: Spec, { tests }: Context) {
  const failures: Finding[] = [],
    warnings: Finding[] = [];
  if (!tests) return { failures, warnings };
  const all = tests.join('\n');
  for (const r of model.requirements) {
    if (!BUILT.includes(r.status as string)) continue;
    for (const c of r.criteria) {
      const id = c.includes('.') ? c : `${r.id}.${c}`;
      if (!all.includes(id)) failures.push({ path: r.prd, message: `${id}: no test is named with it` });
    }
  }
  return { failures, warnings };
}

export const criteria: Check = {
  name: 'criteria',
  summary: 'each criterion of a requirement being built or later has a test named with its ID (DEC-48)',
  run: criteriaCheck,
};
