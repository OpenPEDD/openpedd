// pedd check, `links`: relative links to a missing file or anchor.
import { existsSync } from 'node:fs';
import { join, posix } from 'node:path';
import type { Spec } from '@openpedd/reader';
import { markdown } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

function linksCheck(model: Spec, { root }: Context) {
  const failures: Finding[] = [];
  const anchors = new Map(model.documents.map((d) => [d.path, new Set(d.headings.flatMap((h) => [h.anchor, markdown.slug(h.text)]))]));
  for (const d of model.documents) {
    const text = markdown.stripCode(d.text);
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:)/.test(target)) continue;
      const [file, anchor] = target.split('#');
      const resolved = file ? posix.normalize(posix.join(posix.dirname(d.path), file)) : d.path;
      if (!anchors.has(resolved) && !existsSync(join(root, resolved))) {
        failures.push({ path: d.path, message: `→ ${target}: file not found` });
        continue;
      }
      if (anchor && resolved.endsWith('.md') && !anchors.get(resolved)?.has(anchor))
        failures.push({ path: d.path, message: `→ ${target}: anchor not found` });
    }
  }
  return { failures, warnings: [] };
}

export const links: Check = { name: 'links', summary: 'relative links to a missing file or anchor', run: linksCheck };
