// pedd check, `items`: an item of the definition that others already use and nobody wrote: a warning (ARCH-24, DEC-57).

import type { Spec } from '@openpedd/reader';
import { readItems } from '@openpedd/reader';
import type { Check, Context, Finding } from '../check.js';

/**
 * ARCH-24: an item written before what it needs first. One warning per item nobody wrote, with those that
 * already use it, so each line is one thing to write. A record may not apply, so none is asked for.
 */
function itemsCheck(model: Spec, { inCode }: Context) {
  const items = readItems(model, { inCode });
  const warnings: Finding[] = [];
  for (const i of items) {
    if (i.written !== false || i.record) continue;
    const users = items.filter((x) => x.written && x.needs.includes(i.key)).map((x) => x.name);
    if (users.length)
      warnings.push({
        path: i.at,
        message: `${i.name} is not found, and ${users.join(', ')} ${users.length > 1 ? 'need' : 'needs'} it first (ARCH-24)`,
      });
  }
  return { failures: [], warnings };
}

export const items: Check = {
  name: 'items',
  summary: 'an item of the definition that others already use and nobody wrote: a warning (ARCH-24, DEC-57)',
  run: itemsCheck,
};
