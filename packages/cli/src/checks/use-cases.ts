// pedd check, `use-cases`: the list of use cases against the roles, processes, modules and the PRDs' flows: a contradiction fails, what is still to write warns (DEC-59).

import type { Spec } from '@openpedd/reader';
import { readUseCases } from '@openpedd/reader';
import type { Check, Finding } from '../check.js';

/** DEC-59: the list of use cases. A project with no list is asked for nothing: its flows are its use cases. */
function useCasesCheck(model: Spec) {
  const { findings } = readUseCases(model);
  const of = (kind: string): Finding[] =>
    findings.filter((x) => x.kind === kind).map(({ path, line, message }) => ({ path, line, message: `${message} (DEC-59)` }));
  return { failures: of('contradiction'), warnings: of('missing') };
}

export const useCases: Check = {
  name: 'use-cases',
  summary:
    "the list of use cases against the roles, processes, modules and the PRDs' flows: a contradiction fails, what is still to write warns (DEC-59)",
  run: useCasesCheck,
};
