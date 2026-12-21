// pedd check, `business`: the objectives, roles and processes: a contradiction fails, what is still to write warns (DEC-58).

import type { Spec } from '@openpedd/reader';
import { readBusiness } from '@openpedd/reader';
import type { Check, Finding } from '../check.js';

/**
 * DEC-58: the objectives, the roles and the processes. Two pieces that contradict each other fail; what is
 * still to write warns, since it is written over several conversations. A project whose files have their
 * names from before is asked for nothing new.
 */
function businessCheck(model: Spec) {
  const { findings } = readBusiness(model);
  const of = (kind: string): Finding[] =>
    findings.filter((x) => x.kind === kind).map(({ path, line, message }) => ({ path, line, message: `${message} (DEC-58)` }));
  return { failures: of('contradiction'), warnings: of('missing') };
}

export const business: Check = {
  name: 'business',
  summary: 'the objectives, roles and processes: a contradiction fails, what is still to write warns (DEC-58)',
  run: businessCheck,
};
