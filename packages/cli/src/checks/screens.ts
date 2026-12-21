// pedd check, `screens`: the screen map against the modules: each module on a screen, each screen a module, each tab its PRD, each permission in the matrix, each role lands (ARCH-30, DEC-54).
import { posix } from 'node:path';
import type { Spec } from '@openpedd/reader';
import type { Doc, DocRow } from '@openpedd/reader/markdown';
import { readDoc, sectionTables } from '@openpedd/reader/markdown';
import type { Check, Context, Finding } from '../check.js';
import { codes, none, plain } from './cells.js';

/** Where a product keeps its screen map (ARCH-30). */
export const SCREEN_MAP = 'foundations/architecture/screen-map.md';

/** The rows of the first table in a `## <heading>` section, each as its trimmed cells, with its line. */
function tableUnder(doc: Doc, heading: string): DocRow[] {
  const h = doc.headings.find((x) => x.level === 2 && x.text.toLowerCase() === heading.toLowerCase());
  return h ? (sectionTables(doc, h)[0]?.rows ?? []) : [];
}

/**
 * ARCH-30: the screen map crossed with the modules. With no map nothing is asked: a product with no
 * screens has none.
 */
function screensCheck(model: Spec, { spec }: Context) {
  const failures: Finding[] = [];
  const path = `${spec}/${SCREEN_MAP}`;
  const map = model.documents.find((d) => d.path === path);
  if (!map) return { failures, warnings: [] };
  // Each module, with the PRD files that are not deprecated: `prd`, `receiving`…
  const modules = new Map<string, string[]>();
  for (const prd of model.prds) {
    const file = posix.basename(prd.path, '.md');
    if (!prd.module || file === 'README') continue;
    modules.set(prd.module, [...(modules.get(prd.module) ?? []), ...(prd.status === 'deprecated' ? [] : [file])]);
  }
  // The permission matrix, when the spec has one: a document whose file name says permissions.
  const matrix = model.documents
    .filter((d) => d.path.startsWith(`${spec}/`) && /permissions?[^/]*\.md$/i.test(d.path))
    .map((d) => d.text)
    .join('\n');
  const shown = new Set<string>(),
    screens = new Set<string>();
  const doc = readDoc(map.path, map.text);
  for (const { cells, line } of tableUnder(doc, 'Screens')) {
    const [, screen = '', module = '', tabs = '', permission = ''] = cells;
    const label = none(screen) ? 'a row with no screen' : plain(screen);
    if (!none(screen)) screens.add(plain(screen).toLowerCase());
    if (none(module)) continue;
    const link = module.match(/\]\(([^)#\s]+)/)?.[1];
    const name = link
      ? posix
          .normalize(posix.join(posix.dirname(path), link))
          .slice(`${spec}/modules/`.length)
          .split('/')[0]
      : (codes(module)[0] ?? plain(module));
    if (!modules.has(name)) {
      failures.push({ path, line, message: `${label}: its module ${plain(module)} has no PRD in modules/ (ARCH-30)` });
      continue;
    }
    shown.add(name);
    const files = modules.get(name) as string[];
    for (const tab of codes(tabs))
      if (!files.includes(tab.replace(/\.md$/, '')))
        failures.push({ path, line, message: `${label}: tab \`${tab}\` is no PRD of ${name} that is not deprecated (RULE-54)` });
    const perm = codes(permission)[0];
    if (perm && matrix && !matrix.includes(`\`${perm}\``))
      failures.push({ path, line, message: `${label}: permission \`${perm}\` is not in the permission matrix (ARCH-30)` });
  }
  for (const [name, files] of modules)
    if (files.length && !shown.has(name))
      failures.push({ path, message: `module ${name} is on no screen: add its row, or one with Screen — when it has none (RULE-54)` });
  for (const { cells, line } of tableUnder(doc, 'Landing')) {
    const [role = '', lands = ''] = cells;
    if (none(lands)) failures.push({ path, line, message: `${plain(role)} lands nowhere (RULE-55)` });
    else if (!screens.has(plain(lands).toLowerCase()))
      failures.push({ path, line, message: `${plain(role)} lands on ${plain(lands)}, which is no screen of the map (RULE-55)` });
  }
  return { failures, warnings: [] };
}

export const screens: Check = {
  name: 'screens',
  summary:
    'the screen map against the modules: each module on a screen, each screen a module, each tab its PRD, each permission in the matrix, each role lands (ARCH-30, DEC-54)',
  run: screensCheck,
};
