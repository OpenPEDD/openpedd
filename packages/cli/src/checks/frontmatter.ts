// pedd check, `frontmatter`: each document's frontmatter reads, and carries the fields every document starts with.
import type { Spec } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

const FIELDS = ['title', 'description', 'owner', 'version', 'updated'];

const isDefinition = (path: string, spec: string): boolean => new RegExp(`^${spec}/changes/(archive/)?(?:DEV|CHG)-\\d+/definition\\.md$`).test(path);

function frontmatterCheck(model: Spec, { spec }: Context) {
  const failures: Finding[] = [],
    warnings: Finding[] = [];
  for (const p of model.problems.filter((x) => x.kind === 'frontmatter')) failures.push({ path: p.path, line: p.line, message: p.message });
  for (const d of model.documents) {
    if (!d.path.startsWith(`${spec}/`) || isDefinition(d.path, spec)) continue;
    if (!d.hasFrontmatter) {
      warnings.push({ path: d.path, message: 'no frontmatter' });
      continue;
    }
    if (d.frontmatterProblems.length) continue;
    const missing = FIELDS.filter((f) => !d.frontmatter[f]);
    if (missing.length) failures.push({ path: d.path, line: 1, message: `the frontmatter lacks ${missing.map((f) => `\`${f}\``).join(', ')}` });
  }
  return { failures, warnings };
}

export const frontmatter: Check = {
  name: 'frontmatter',
  summary: "each document's frontmatter reads, and carries the fields every document starts with",
  run: frontmatterCheck,
};
