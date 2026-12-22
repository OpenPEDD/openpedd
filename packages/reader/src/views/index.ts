// viewData: the data of every project view, one builder per kind (ARCH-22). The same files give the
// same `views.json`, byte for byte: nothing in it depends on the clock or on the order files come in.

import type { Prep } from '../model/prep.js';
import { itemAt, prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import * as activity from './activity.js';
import * as business from './business.js';
import type { Loose, View, ViewSources } from './common.js';
import { loose } from './common.js';
import * as context from './context.js';
import * as dataModel from './data-model.js';
import * as decisions from './decisions.js';
import * as entities from './entities.js';
import * as glossary from './glossary.js';
import type { Names } from './names.js';
import * as prd from './prd.js';
import * as risks from './risks.js';
import * as rules from './rules.js';
import * as security from './security.js';
import * as sequence from './sequence.js';
import * as stages from './stages.js';
import * as states from './states.js';
import * as stories from './stories.js';
import * as useCases from './use-cases.js';

/** The kinds, in the order the page lists them ([views](spec/modules/views/prd.md#the-views), DEC-47). */
export const KINDS = ['stages', 'entities', 'data-model', 'states', 'activity', 'sequence', 'security', 'context', 'prd', 'glossary'];
/** Kinds built only for their loose items: their checks stay in `pedd check`, their views are gone (DEC-47). */
export const CHECK_ONLY = ['decisions', 'business', 'use-cases', 'rules', 'stories', 'risks'];
/** What each view module gives: its view and the loose items it found. */
interface Builder {
  build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] };
}

export type { Loose, Matrix, View, ViewEdge, ViewEmpty, ViewNode, ViewSources } from './common.js';

/** `views.json`: what `viewData` gives. */
export interface ViewsData {
  format: number;
  product: string | null;
  commit: string | null;
  views: Record<string, View>;
  loose: Loose[];
  names?: Names;
}

const BUILDERS: Record<string, Builder> = {
  stages,
  decisions,
  entities,
  'data-model': dataModel,
  states,
  security,
  context,
  business,
  activity,
  sequence,
  prd,
  'use-cases': useCases,
  glossary,
  rules,
  stories,
  risks,
} as unknown as Record<string, Builder>;

/** The format of `views.json`; a change to its shape is a major of the reader (ARCH-20). */
export const VIEWS_FORMAT = 1;

/** The view an ID defined nowhere is marked in: the view of the document that cites it. */
function viewOfPath(c: Prep, path: string): string {
  const rel = path.slice(c.root.length + 1);
  if (rel.startsWith('decisions/')) return 'decisions';
  if (rel === 'foundations/business/stages.md') return 'stages';
  if (rel.startsWith('foundations/domain/')) return 'entities';
  if (rel === 'foundations/business-map/stories.md') return 'stories';
  if (rel.startsWith('foundations/business-map/')) return 'business';
  if (rel.startsWith('modules/')) return 'prd';
  if (rel === 'foundations/glossary.md') return 'glossary';
  if (rel === 'open/risks.md') return 'risks';
  if (rel.startsWith('foundations/rules/')) return 'rules';
  if ([c.foundation('Roles & Permissions'), c.foundation('Security Policy')].some((d) => d?.path === path)) return 'security';
  return 'context';
}

const cmp = <T extends string | number>(a: T, b: T): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Every view of a spec, and every loose item (RULE-27).
 *
 * @param model    what `readSpec` gives.
 * @param sources  what the caller has beyond the spec; each one missing leaves its view empty:
 *   workspace     workspace.yaml, parsed; `workspaceLines` maps a component's path to its line
 *   files         path → text of the files `views.security` and `views.data-model` name in workspace.yaml
 *   stack         `.pedd/stack.json`, parsed
 *   packages      component path → { name, dependencies }: the workspace graph
 *   branches      [{ name, files: path → text of its `changes/` }]: every change branch
 *   product · commit   what the file names it was built from
 *
 * `names`, when the Glossary has a column per locale: each name → { locale → label } (DEC-33).
 */
export function viewData(model: Spec, sources: ViewSources = {}): ViewsData {
  const c = prep(model, sources);
  const views: Record<string, View> = {};
  const all: Loose[] = [];
  for (const kind of [...KINDS, ...CHECK_ONLY]) {
    const { view, loose: found } = BUILDERS[kind].build(model, sources);
    if (KINDS.includes(kind)) views[kind] = view;
    all.push(...found);
  }
  // An ID cited and defined nowhere, once per item that cites it.
  const seen = new Set<string>();
  for (const x of c.ids.cited) {
    if (c.ids.defined.has(x.id)) continue;
    const item = itemAt(c, x.path, x.line);
    const key = `${item.id}|${x.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    all.push(
      loose(viewOfPath(c, x.path), 'undefined-id', {
        id: item.id,
        says: item.says,
        path: x.path,
        line: x.line,
        message: `cites \`${x.id}\`, defined nowhere`,
      }),
    );
  }
  all.sort(
    (a, b) =>
      cmp([...KINDS, ...CHECK_ONLY].indexOf(a.view), [...KINDS, ...CHECK_ONLY].indexOf(b.view)) ||
      cmp(a.at, b.at) ||
      a.line - b.line ||
      cmp(a.kind, b.kind) ||
      cmp(a.id, b.id) ||
      cmp(a.message, b.message),
  );
  // Each name's label per locale, from the Glossary (DEC-33); left out when there is none, so a spec without
  // labels gives the same views.json as before.
  const labels = glossary.names(model, sources) as Names;
  return {
    format: VIEWS_FORMAT,
    product: sources.product ?? (sources.workspace?.project as string | undefined) ?? null,
    commit: sources.commit ?? null,
    views,
    loose: all,
    ...(Object.keys(labels).length ? { names: labels } : {}),
  };
}

/** The view a page opens on: the first with loose items, or `context` (F1.3). */
export const firstView = (data: Pick<ViewsData, 'loose'>): string => KINDS.find((k) => data.loose.some((l) => l.view === k)) ?? 'context';

export { toMermaid } from './mermaid.js';
export { renderViews } from './render.js';
export { scopeView } from './scope.js';
