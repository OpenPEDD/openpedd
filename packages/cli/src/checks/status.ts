// pedd check, `status`: each PRD's status is that of its least advanced requirement (DEC-28, ENT-03).

import type { Spec } from '@openpedd/reader';
import { leastAdvanced, REQUIREMENT_STATUSES } from '@openpedd/reader';
import type { Check, Finding } from '../check.js';

function statusCheck(model: Spec) {
  const failures: Finding[] = [];
  const known = (s: string | null) => REQUIREMENT_STATUSES.includes(s as string);
  for (const prd of model.prds) {
    if (prd.status && !known(prd.status))
      failures.push({ path: prd.path, line: 1, message: `status \`${prd.status}\` is not one of ${REQUIREMENT_STATUSES.join(', ')}` });
    const own = prd.requirements.filter((r) => r.statusFrom === 'column');
    for (const r of own)
      if (!known(r.status))
        failures.push({ path: prd.path, message: `${r.id}: status \`${r.status}\` is not one of ${REQUIREMENT_STATUSES.join(', ')}` });
    // DEC-28: without the column, each requirement shows the PRD's status, so there is nothing to disagree.
    if (!own.length || !prd.status) continue;
    const least = leastAdvanced(prd.requirements.map((r) => r.status));
    if (least && least !== prd.status)
      failures.push({ path: prd.path, line: 1, message: `status \`${prd.status}\`, but its least advanced requirement is \`${least}\` (DEC-28)` });
  }
  return { failures, warnings: [] };
}

export const status: Check = {
  name: 'status',
  summary: "each PRD's status is that of its least advanced requirement (DEC-28, ENT-03)",
  run: statusCheck,
};
