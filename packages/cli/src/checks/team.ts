// pedd check, `team`: workspace.yaml `team`: each person holds one or more roles of ENT-24, one email each.
import type { Spec } from '@openpedd/reader';
import { teamOf } from '../team.js';
import type { Check, Context, Finding } from '../check.js';

function teamCheck(_model: Spec, { team }: Context) {
  return { failures: teamOf(team).problems.map((message) => ({ path: 'workspace.yaml', message })), warnings: [] };
}

export const team: Check = { name: 'team', summary: 'workspace.yaml `team`: each person holds one or more roles of ENT-24, one email each', run: teamCheck };
