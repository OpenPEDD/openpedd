// pedd check, `commits`: each commit the change adds, merges aside, has a typed title: a warning (ARCH-06, DEC-55).
import type { Spec } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

/** The types a commit title starts with (ARCH-06, commit titles): commitlint's conventional ones, and `spec`. */
export const COMMIT_TYPES = ['build', 'chore', 'ci', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'spec', 'style', 'test'];

const TYPED = new RegExp(`^(?:${COMMIT_TYPES.join('|')})(?:\\([^()\\s][^()]*\\))?!?: \\S`);
const REQUEST = /^(?:DEV|CHG)-\d{3,} · request: [a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Whether a title has the shape ARCH-06 asks: `<type>(<area>): <what changed>`, or a request's first commit. */
export const isCommitTitle = (title: string): boolean => TYPED.test(title) || REQUEST.test(title);

function commitsCheck(_model: Spec, { commits }: Context) {
  const warnings: Finding[] = [];
  for (const c of commits || []) {
    if (!isCommitTitle(c.title))
      warnings.push({
        path: c.sha,
        message: `"${c.title}": a title is <type>(<module or area>): <what changed>, with a type of ${COMMIT_TYPES.join(', ')}; or DEV-nnn · request: <slug> (ARCH-06). git commit --amend, or git rebase to reword it`,
      });
  }
  return { failures: [], warnings };
}

export const commits: Check = {
  name: 'commits',
  summary: 'each commit the change adds, merges aside, has a typed title: a warning (ARCH-06, DEC-55)',
  run: commitsCheck,
};
