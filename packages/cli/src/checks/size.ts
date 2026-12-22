// pedd check, `size`: token budgets per document (RULE-04): a warning, never a failure (DEC-49).
import type { Spec } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

/** English prose averages about 4 characters per token (RULE-04). */
export const tokens = (text: string): number => Math.ceil(text.length / 4);

/**
 * The budget of a document (RULE-04), with workspace.yaml's `budgets` over the defaults: by layer
 * (`foundations: 2000`) or by folder or file, a key with a slash (`foundations/business-map/: 8000`); the
 * longest one that holds the document wins over its layer.
 */
export function budgetOf(path: string, spec: string, budgets: Record<string, number> = {}): number | null {
  const rel = path.startsWith(`${spec}/`) ? path.slice(spec.length + 1) : null;
  if (rel === null) return null;
  const b: Record<string, number> = {
    modules: 4000,
    foundations: 2000,
    glossary: 4000,
    decisions: 1000,
    open: 2000,
    deltas: 1000,
    'foundations/business-map/': 8000,
    ...budgets,
  };
  const folder = Object.keys(b)
    .filter((k) => k.includes('/') && (rel === k || rel.startsWith(k.endsWith('/') ? k : `${k}/`)))
    .sort((x, y) => y.length - x.length)[0];
  if (folder) return Number(b[folder]);
  if (rel === 'foundations/glossary.md') return b.glossary;
  if (/^changes\/(archive\/)?(?:DEV|CHG)-\d+\/deltas\//.test(rel)) return b.deltas;
  return b[rel.split('/')[0]] ?? null;
}

function sizeCheck(model: Spec, { spec, budgets, before }: Context) {
  const failures: Finding[] = [],
    warnings: Finding[] = [];
  for (const d of model.documents) {
    const budget = budgetOf(d.path, spec, budgets);
    if (!budget) continue;
    const now = tokens(d.text);
    if (now <= budget) continue;
    const was = before(d.path);
    warnings.push({ path: d.path, message: `${now} tokens, budget ${budget}${was != null && now <= tokens(was) ? ' (did not grow)' : ''}` });
  }
  return { failures, warnings };
}

export const size: Check = { name: 'size', summary: 'token budgets per document (RULE-04): a warning, never a failure (DEC-49)', run: sizeCheck };
