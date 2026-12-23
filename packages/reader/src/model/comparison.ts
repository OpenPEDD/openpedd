// readComparison: the definition against the code, item by item, for what can be read with no model and no
// guess (ARCH-36, DEC-76). A person settles each difference: nothing is copied from the code to the spec.
import { clean } from '../markdown.js';
import { readElements } from './impact.js';
import { prep } from './prep.js';
import type { ViewSources } from './sources.js';
import type { Spec } from './spec.js';
import type { Answer, Compared } from './tables.js';
import { compare, meet, schemaOf } from './tables.js';

/** How each item is compared: what is read alone, what an agent reads, and what only a person can say. */
export interface Comparison {
  item: string;
  alone: string | null;
  agent: string | null;
  person: string | null;
}
type Way = [items: string[], alone: string | null, agent: string | null, person: string | null];
/** The one list of how each item is compared (ARCH-36). */
export const COMPARISONS: Comparison[] = (
  [
    [['goal', 'roles', 'processes'], null, null, 'The client confirms it when the development touched it'],
    [['glossary'], 'Names no longer used, in the texts', 'A name in the code that is not the one written', null],
    [['rules'], 'A rule no test names', 'What the code decides and no rule says', null],
    [['entities', 'data'], 'Tables, columns, relations and values', 'Whether a column means what its field says', null],
    [['general-requirements'], 'Its measure, when it has a number', 'Whether what measures it measures that', null],
    [['brand', 'design-system'], 'Values and pieces off the system', 'The tone; two pieces that do the same', null],
    [['use-cases', 'prd'], 'A criterion no test names', 'What the code does and no requirement says', null],
    [['modules'], null, 'What each area uses of the others', 'The team confirms the cut still holds'],
    [['screens-and-navigation'], 'Routes no screen covers', 'Whether each screen serves its purpose', null],
    [['permissions'], 'Actions in one side only', 'Whether each check stops who it should', null],
    [['system'], null, 'Blocks and connections the drawing lacks', 'The team confirms the drawing'],
    [['environments', 'integrations'], 'Names of keys nobody wrote down', 'What each operation sends, and what happens when it fails', null],
    [['authentication'], null, 'Providers, session length and second factor', null],
  ] as Way[]
).flatMap(([items, alone, agent, person]) => items.map((item) => ({ item, alone, agent, person })));

/** One thing compared, with the item it belongs to and where it was found. */
export interface ItemCompared extends Compared {
  item: string;
  at: string | null;
}

/** Where the code asks whether someone may: `can('order.edit')`, `require_permission('order.edit')`. */
const ASKS =
  /\b(?:can|may|authorize|allows?|has_?permission|require_?permission|check_?permission)\w*\s*\(\s*(?:[^()'"`]*,\s*)?['"`]([\w-]+(?:[.:][\w-]+)+)['"`]/gi;
const KEYS =
  /(?:process\.env|import\.meta\.env)(?:\.|\[['"])([A-Z][A-Z0-9_]+)|(?:Deno\.env\.get|os\.environ\.get|os\.getenv|getenv)\(\s*['"]([A-Z][A-Z0-9_]+)|os\.environ\[['"]([A-Z][A-Z0-9_]+)/g;
/** What the platform or the tools set, and no project writes down. */
const GIVEN =
  /^(NODE_ENV|CI|PORT|TZ|HOME|PATH|DEV|PROD|MODE|SSR|BASE_URL|NEXT_RUNTIME|NEXT_PHASE|(VERCEL|GITHUB|RUNNER|npm)_\w*|VERCEL|NEXT_PUBLIC_VERCEL_\w+)$/;
const PAGE = /(?:^|\/)app\/((?:.*\/)?)page\.(?:tsx|jsx|ts|js|mdx)$/;

/** The route of a page of the Next.js app router: its groups and slots are no part of it. */
export const routeOf = (path: string): string | null => {
  const m = path.match(PAGE);
  if (!m) return null;
  const parts = m[1].split('/').filter((s) => s && !/^\(.*\)$/.test(s) && !s.startsWith('@'));
  // An intercepted route is shown over another screen, and is that screen's own page elsewhere.
  return parts.some((s) => /^\(\.+\)/.test(s)) ? null : `/${parts.join('/')}`;
};
/** Whether a route written with its values is one of a page's: `/o/acme/hub` is `/o/[org]/hub`. */
export const isRoute = (page: string, route: string): boolean => {
  const a = page.split('/').filter(Boolean),
    b = route.split(/[?#]/)[0].split('/').filter(Boolean);
  for (const [i, s] of a.entries()) {
    if (/^\[\[?\.\.\./.test(s)) return b.length > i || s.startsWith('[[');
    if (b[i] === undefined || (!/^\[.*\]$/.test(s) && s !== b[i])) return false;
  }
  return a.length === b.length;
};

/** @param code  the code's files, as path → text: no test, no dependency; `.env.example` and `design-sweep.json` too. */
export function readComparison(model: Spec, sources: ViewSources, code: Map<string, string>): ItemCompared[] {
  const c = prep(model, sources);
  const out: ItemCompared[] = [];
  const add = (item: string, what: string, inSpec: string, inCode: string, answer: Answer, at: string | null) =>
    out.push({ item, what, inSpec, inCode, answer, at });

  const schema = schemaOf(c);
  if (schema) for (const r of compare(c, meet(c, schema))) out.push({ item: r.what.startsWith('ENT-') ? 'entities' : 'data', at: null, ...r });

  const files = [...code].filter(([p]) => /\.(m?[jt]sx?|py|rb|go|php|sql|vue|svelte)$/.test(p));
  // Permissions: each action of the matrix is in the code, and each one the code asks for is in the matrix.
  const actions = [...readElements(model).values()].filter((e) => e.item === 'permissions' && /^[\w-]+([.:][\w-]+)+$/.test(e.name));
  if (actions.length) {
    const all = files.map(([, t]) => t).join('\n');
    const known = new Set(actions.map((a) => a.name));
    for (const a of actions) {
      const there = [`'${a.name}'`, `"${a.name}"`, `\`${a.name}\``].some((q) => all.includes(q));
      add('permissions', a.name, a.name, there ? a.name : '', there ? 'current' : 'missing in the code', `${a.path}:${a.line}`);
    }
    const seen = new Set<string>();
    for (const [p, t] of files)
      for (const m of t.matchAll(ASKS))
        if (!known.has(m[1]) && !seen.has(m[1])) {
          seen.add(m[1]);
          add('permissions', m[1], '', m[1], 'undocumented', p);
        }
  }
  // Screens: each route of the app is a screen of the plan that measures them.
  const plans = [...code].filter(([p]) => /(^|\/)design-sweep\.json$/.test(p));
  for (const [plan, text] of plans) {
    const app = plan.slice(0, plan.lastIndexOf('/') + 1);
    let screens: { name?: string; route?: string; routes?: Record<string, string> }[] = [];
    try {
      screens = JSON.parse(text).screens ?? [];
    } catch {
      continue;
    }
    const routes = screens.flatMap((s) => [s.route, ...Object.values(s.routes ?? {})]).filter((r): r is string => !!r);
    for (const p of [...code.keys()].filter((x) => x.startsWith(app)).sort()) {
      const page = routeOf(p.slice(app.length));
      if (!page) continue;
      const there = routes.find((r) => isRoute(page, r));
      add('screens-and-navigation', page, there ?? '', page, there ? 'current' : 'undocumented', p);
    }
  }
  // The names of the keys, never a value: each one the code reads is written down somewhere.
  const example = [...code].filter(([p]) => /(^|\/)\.env[\w.-]*example$|(^|\/)turbo\.json$/.test(p)).map(([, t]) => t);
  const written = [...example, ...model.documents.map((d) => clean(d.text))].join('\n');
  const keys = new Map<string, string>();
  for (const [p, t] of files) for (const m of t.matchAll(KEYS)) if (!keys.has(m[1] ?? m[2] ?? m[3])) keys.set(m[1] ?? m[2] ?? m[3], p);
  for (const [k, p] of [...keys].sort()) {
    if (GIVEN.test(k)) continue;
    const there = new RegExp(`\\b${k}\\b`).test(written);
    add('environments', k, there ? k : '', k, there ? 'current' : 'undocumented', p);
  }
  return out;
}
