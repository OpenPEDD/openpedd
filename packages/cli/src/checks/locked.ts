// pedd check, `locked`: each test locked in tests.lock at the end of build·tests is as it was locked (DEC-50).
import type { Spec } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';
import { LOCK } from '../lock.js';

function lockedCheck(_model: Spec, { locked }: Context) {
  const failures: Finding[] = [];
  for (const l of locked || []) {
    if (l.now === null)
      failures.push({
        path: l.path,
        message: `locked in ${LOCK}, but gone: a deviation removes the test and its line together, listed in the PR's Spec section`,
      });
    else if (l.now !== l.hash)
      failures.push({
        path: l.path,
        message: `changed after it was locked red: if the test is wrong, it is a deviation: the test and its line (pedd lock) change together, listed in the PR's Spec section, and a person approves it at the merge`,
      });
  }
  return { failures, warnings: [] };
}

export const locked: Check = {
  name: 'locked',
  summary: 'each test locked in tests.lock at the end of build·tests is as it was locked (DEC-50)',
  run: lockedCheck,
};
