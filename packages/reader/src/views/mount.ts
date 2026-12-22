// The renderer of the project views (ARCH-22, FR-VEW-19). It reads `views.json` and lays out each graph
// with ELK on every render: no position is stored. `renderViews` inlines it into one page; an app imports
// it from `@openpedd/reader/mount` and mounts it into one element, with `views.css`.

import type { Loose, Matrix, View, ViewEdge, ViewEmpty, ViewNode } from './common.js';
import type { ViewsDiff } from './diff.js';
import type { Names } from './names.js';
import { localizeViews, namesLocales } from './names.js';
import type { Scope } from './scope.js';
import { scopeView } from './scope.js';
import type { Diagram } from './uml.js';
import { layoutActivity, layoutSequence } from './uml.js';

/** `views.json` as the page reads it: `loose` may be absent, for a host that strips it. */
export interface MountData {
  product?: string | null;
  commit?: string | null;
  views: Record<string, View>;
  loose?: Loose[];
  names?: Names;
  [field: string]: unknown;
}

interface ElkPoint {
  x: number;
  y: number;
}
interface ElkLaidOut {
  width: number;
  height: number;
  children: { id: string; x: number; y: number }[];
  edges: { sections?: { startPoint: ElkPoint; endPoint: ElkPoint; bendPoints?: ElkPoint[] }[] }[];
}
/** The ELK constructor, as much of it as the page uses. */
export type ElkConstructor = new () => { layout(graph: unknown): Promise<ElkLaidOut> };

/** Where the page stands: what `onNavigate` is told. */
export interface Navigation {
  kind: string;
  id: string;
  depth: number;
}

export interface MountOptions {
  ELK?: ElkConstructor;
  open?: { kind?: string; id?: string | null; depth?: number | string } | null;
  sourceBase?: string;
  links?: (node: ViewNode) => { label: string; href: string }[] | null | undefined;
  overlay?: Record<string, { state: string; label?: string }>;
  diff?: ViewsDiff | null;
  labels?: Record<string, string>;
  hash?: boolean;
  onNavigate?: (state: Navigation) => void;
  locale?: string | null;
  live?: boolean;
}

/** What `mountViews` gives back. */
export interface Mounted {
  go(patch: Partial<MountState>): void;
  readonly data: MountData;
  destroy(): void;
}

interface MountState {
  kind: string;
  id: string;
  depth: number;
  selected: string | null;
  expanded: Set<string | null | undefined>;
}
/** A child `el` appends: an element, text, or nothing; lists are flattened once. */
type Kid = Node | string | number | null | undefined | false | Kid[];
/** A view's field, as a node of the entities view carries it. */
interface NodeField {
  name: string;
  type?: string;
  holds?: string;
  written?: string;
}
/** An edge as drawn: several between two groups count as one. */
type DrawnEdge = ViewEdge & { count?: number };

/**
 * Draws every view into `root`.
 *
 * @param data              what `viewData` gives; `loose` may be absent (a host that strips it).
 * @param options.ELK       the ELK constructor (`elkjs/lib/elk.bundled.js`); `globalThis.ELK` by default.
 * @param options.open      { kind, id, depth }: where it opens.
 * @param options.sourceBase what a node's `at` is joined to for its link.
 * @param options.links     node → [{ label, href }]: the host's links of a node (the Cloud's PRD, request, deploy).
 * @param options.overlay   ID → { state, label }: live data drawn on top, never part of `data`.
 * @param options.diff      what `diffViews(older, data)` gives: added and changed nodes marked, removed ones listed.
 * @param options.labels    the page's words, by key, in the person's language.
 * @param options.hash      false when the host keeps the state in its own URL; `onNavigate(state)` is told.
 * @param options.locale    the locale to show the spec's names in, by their Glossary label (FR-VEW-26); the page
 *                          offers the others `data.names` has. Absent: the names as `data` gives them.
 */
export function mountViews(root: Element, data: MountData, opts?: MountOptions | null): Mounted {
  // biome-ignore lint/suspicious/noRedundantUseStrict: the page inlines this function into a classic script, which is not strict by itself
  'use strict';
  let options: MountOptions = opts || {};
  const ELK = (options.ELK ?? (globalThis as { ELK?: ElkConstructor }).ELK)!;
  const L = (key: string, fallback: string): string => options.labels?.[key] || fallback;
  // The names by their label in the reader's locale (DEC-33); `raw` keeps them as written.
  const raw = data;
  const locales = options.locale && raw.names ? namesLocales(raw.names) : [];
  let locale = options.locale || null;
  data = localizeViews(raw, locale);
  const useHash = options.hash !== false;
  if (options.sourceBase == null) options = { ...options, sourceBase: '' };
  const KINDS = ['stages', 'entities', 'data-model', 'states', 'activity', 'sequence', 'security', 'context', 'prd', 'glossary'];
  const SHOWS0: Record<string, string> = {
    stages: 'The stages of the work with the client: where it stands, what each delivers, what is missing and what is next',
    entities: 'Each entity with its fields, its relations, and the modules that use it',
    'data-model': 'Each table as the code holds it, the entity it is, and where the two differ',
    states: 'One state machine per entity',
    security: 'Who does what, what protects each table, and the security rules',
    context: 'The system, who uses it, its apps and packages, and the services each talks to',
    activity:
      'Each business process as a UML activity: a lane per role, its steps, decisions with their guards, loops, parallel steps, objects and ends',
    sequence:
      'Each flow that talks to an outside service or runs asynchronously: its parties, its messages in order, and what happens when one fails',
    prd: 'Modules and their PRDs; a PRD opens to its flows, use cases, transitions, requirements and criteria',
    glossary: 'Every name: what it is, how it is said, and where it is defined',
  };
  const SHOWS = Object.fromEntries(Object.entries(SHOWS0).map(([k, v]) => [k, L(`shows.${k}`, v)]));
  const TITLES: Record<string, string> = { prd: L('kind.prd', 'PRDs'), 'data-model': L('kind.data-model', 'Data model') };
  const DIRECTION: Record<string, string> = { prd: 'RIGHT', states: 'RIGHT' };
  const GROUPED_OVER = 150;
  const elk = new ELK();
  // Typed as an HTMLElement whether it is HTML or SVG: the page uses only what both have.
  const el = (tag: string, attrs: Record<string, unknown> = {}, ...kids: Kid[]): HTMLElement => {
    const svg = ['svg', 'g', 'rect', 'path', 'text', 'tspan', 'title', 'circle', 'line', 'polygon'].includes(tag);
    const n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'on') for (const [ev, fn] of Object.entries(v as Record<string, EventListener>)) n.addEventListener(ev, fn);
      else if (k === 'text') n.textContent = v as string;
      else n.setAttribute(k, v === true ? '' : (v as string));
    }
    for (const kid of kids.flat()) if (kid != null) n.append((kid as Node).nodeType ? (kid as Node) : document.createTextNode(String(kid)));
    return n as HTMLElement;
  };
  const allLoose = data.loose || [];
  const looseOf = (kind: string): Loose[] => allLoose.filter((l) => l.view === kind);
  const diffOf = (kind: string) => options.diff?.kinds?.[kind] || null;
  const first = KINDS.find((k) => looseOf(k).length) || 'context';
  const live = options.overlay || {};
  const state: MountState = { kind: first, id: '', depth: 1, selected: null, expanded: new Set() };
  const fromHash = () => {
    const [kind, id, depth] = decodeURIComponent(location.hash.slice(1)).split('|');
    if (KINDS.includes(kind)) Object.assign(state, { kind, id: id || '', depth: Number(depth) || 1 });
  };
  if (options.open && KINDS.includes(options.open.kind as string))
    Object.assign(state, { kind: options.open.kind as string, id: options.open.id || '', depth: Number(options.open.depth) || 1 });
  if (useHash && location.hash) fromHash();

  const side = el('nav', { class: 'side', 'aria-label': 'Views' });
  const main = el('main', { class: 'main' });
  const detail = el('aside', { class: 'detail', 'aria-label': 'Item' });
  root.replaceChildren(side, main, detail);
  // A draw's window listeners live until the next draw; the mount's until destroy.
  let drawn = new AbortController();
  const mounted = new AbortController();

  function go(patch: Partial<MountState>): void {
    Object.assign(state, patch);
    const h = `#${[state.kind, state.id, state.id ? state.depth : ''].filter((x) => x !== '').join('|')}`;
    if (useHash && location.hash !== h) history.replaceState(null, '', h);
    if (options.onNavigate) options.onNavigate({ kind: state.kind, id: state.id, depth: state.depth });
    draw();
  }

  function drawSide() {
    side.replaceChildren(
      el('h1', { text: data.product ? `${data.product} · views` : 'Project views' }),
      el('p', {
        class: 'meta',
        text: [data.commit && `commit ${data.commit}`, data.loose ? `${allLoose.length} ${L('loose', 'loose')}` : null].filter(Boolean).join(' · '),
      }),
      ...(locales.length > 1
        ? [
            el(
              'label',
              { class: 'locale' },
              `${L('namesIn', 'Names in')} `,
              el(
                'select',
                {
                  'aria-label': L('namesIn', 'Names in'),
                  on: {
                    change: (e: Event) => {
                      locale = (e.target as HTMLSelectElement).value;
                      data = localizeViews(raw, locale);
                      draw();
                    },
                  },
                },
                locales.map((l) => el('option', { value: l, selected: l === locale, text: l })),
              ),
            ),
          ]
        : []),
      ...KINDS.filter((k) => data.views[k]).map((k) => {
        const v = data.views[k];
        const n = looseOf(k).length,
          d = diffOf(k),
          changed = d ? d.count.added + d.count.removed + d.count.changed : 0;
        return el(
          'button',
          {
            'aria-current': state.kind === k ? 'page' : null,
            class: v.empty ? 'empty' : null,
            title: SHOWS[k],
            on: { click: () => go({ kind: k, id: '', selected: null, expanded: new Set() }) },
          },
          L(`kind.${k}`, k.replace('-', ' ')),
          data.loose ? el('span', { class: `n${n ? '' : ' zero'}`, text: n }) : null,
          changed ? el('span', { class: 'n diff', title: L('changed', 'changed'), text: `±${changed}` }) : null,
        );
      }),
    );
  }

  /** The text of a label cut into lines that fit a node. */
  function wrap(s: unknown, width = 30): string[] {
    const words = String(s || '').split(/\s+/),
      lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > width && cur) {
        lines.push(cur);
        cur = w;
      } else cur = (cur + ' ' + w).trim();
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 4).map((l, i, a) => (i === 3 && words.join(' ').length > a.join(' ').length ? `${l.slice(0, width - 1)}…` : l));
  }
  const color = (type: string): string => {
    const all = [
      'dec',
      'adr',
      'entity',
      'module',
      'state',
      'role',
      'action',
      'table',
      'policy',
      'sec',
      'system',
      'app',
      'package',
      'external',
      'symbol',
      'prc',
      'buc',
      'flow',
      'step',
      'alternate',
      'exception',
      'fr',
      'nfr',
      'change',
      'prd',
      'initial',
      'action',
      'decision',
      'final',
      'actor',
      'usecase',
      'object',
      'stage',
      'piece',
    ];
    const i = all.indexOf(type);
    return `var(--t${((i < 0 ? type.length : i) % 9) + 1})`;
  };

  /** The nodes and edges drawn: when the view is big, every group not expanded is one node. */
  function visible(view: View): { nodes: ViewNode[]; edges: DrawnEdge[]; grouped: boolean } {
    if (view.nodes.length <= GROUPED_OVER) return { nodes: view.nodes, edges: view.edges, grouped: false };
    const group = new Map(view.nodes.map((n) => [n.id, n.group || '—']));
    const shown = (id: string): string => (state.expanded.has(group.get(id)) ? id : `group:${group.get(id)}`);
    const nodes: ViewNode[] = [],
      seen = new Set<string>();
    for (const n of view.nodes) {
      const id = shown(n.id);
      if (seen.has(id)) continue;
      seen.add(id);
      nodes.push(
        id === n.id
          ? n
          : {
              id,
              type: 'group',
              label: `${group.get(n.id)} (${view.nodes.filter((x) => group.get(x.id) === group.get(n.id)).length})`,
              group: group.get(n.id),
            },
      );
    }
    const edges = new Map<string, DrawnEdge>();
    for (const e of view.edges) {
      const from = shown(e.from),
        to = shown(e.to);
      if (from === to) continue;
      const k = `${from}|${to}|${e.type}`;
      edges.set(k, edges.has(k) ? ({ ...edges.get(k), count: edges.get(k)!.count! + 1 } as DrawnEdge) : { ...e, from, to, count: 1 });
    }
    return { nodes, edges: [...edges.values()], grouped: true };
  }

  async function drawGraph(kind: string, view: View, box: HTMLElement): Promise<void> {
    const { nodes, edges, grouped } = visible(view);
    const loose = new Set(looseOf(kind).map((l) => l.id));
    const sized = nodes.map((n) => {
      const lines = wrap(n.label);
      const idLine = n.type !== 'group' && !/^[a-z]+:/.test(n.id) ? n.id : null;
      const w = Math.max(90, Math.min(250, Math.max(...lines.map((l) => l.length), (idLine || '').length) * 7 + 26));
      return { n, lines, idLine, width: w, height: 16 * lines.length + (idLine ? 16 : 0) + 16 };
    });
    const graph = {
      id: 'root',
      layoutOptions: {
        'elk.algorithm': 'layered',
        'elk.direction': DIRECTION[kind] || 'DOWN',
        'elk.spacing.nodeNode': '24',
        'elk.layered.spacing.nodeNodeBetweenLayers': '46',
        'elk.edgeRouting': 'SPLINES',
        'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
      },
      children: sized.map((s) => ({ id: s.n.id, width: s.width, height: s.height })),
      edges: edges.map((e, i) => ({ id: `e${i}`, sources: [e.from], targets: [e.to] })),
    };
    const laid = await elk.layout(graph);
    if (state.kind !== kind) return;
    const pos = new Map(laid.children.map((c) => [c.id, c]));
    const W = Math.ceil(laid.width + 40),
      H = Math.ceil(laid.height + 40);
    const svg = el('svg', { width: W, height: H, viewBox: `-20 -20 ${W} ${H}`, role: 'img', 'aria-label': `${kind} view` });
    const gEdges = el('g'),
      gNodes = el('g');
    laid.edges.forEach((le, i) => {
      const e = edges[i];
      for (const s of le.sections || []) {
        const pts = [s.startPoint, ...(s.bendPoints || []), s.endPoint];
        const d = pts.map((p, j) => `${j ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
        const end = pts[pts.length - 1],
          prev = pts[pts.length - 2];
        const a = Math.atan2(end.y - prev.y, end.x - prev.x);
        const head = `M${end.x},${end.y} L${end.x - 7 * Math.cos(a - 0.4)},${end.y - 7 * Math.sin(a - 0.4)} M${end.x},${end.y} L${end.x - 7 * Math.cos(a + 0.4)},${end.y - 7 * Math.sin(a + 0.4)}`;
        const mid = pts[Math.floor(pts.length / 2)];
        const label = [e.type, e.label, e.count! > 1 ? `×${e.count}` : null].filter(Boolean).join(' · ');
        gEdges.append(
          el(
            'g',
            { class: `edge ${e.type.replace(/\s+/g, '-')}` },
            el('path', { d }),
            el('path', { d: head }),
            el('title', { text: `${e.from} → ${e.to}: ${label}${e.at ? ` (${e.at}:${e.line})` : ''}` }),
            pts.length > 2 || edges.length < 60
              ? el('text', { x: mid.x + 4, y: mid.y - 4, text: label.length > 28 ? `${label.slice(0, 27)}…` : label })
              : null,
          ),
        );
      }
    });
    for (const s of sized) {
      const p = pos.get(s.n.id)!;
      const dk = diffOf(kind),
        mark = dk ? (dk.added.includes(s.n.id) ? 'added' : dk.changed.includes(s.n.id) ? 'changed' : '') : '';
      const cls = [
        'node',
        s.n.type === 'group' ? 'group' : '',
        loose.has(s.n.id) ? 'loose' : '',
        state.selected === s.n.id ? 'sel' : '',
        mark,
        live[s.n.id] ? `live live-${live[s.n.id].state}` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const g = el('g', {
        class: cls,
        'data-id': s.n.id,
        transform: `translate(${p.x},${p.y})`,
        tabindex: 0,
        role: 'button',
        'aria-label': `${s.n.label}${s.idLine ? ` (${s.idLine})` : ''}`,
        on: {
          click: () => {
            if (s.n.type === 'group') {
              state.expanded.add(s.n.group);
              draw();
            } else if (kind === 'prd' && !state.id && s.n.type === 'prd') go({ id: s.n.group as string, selected: s.n.id });
            else select(s.n.id);
          },
          keydown: (ev: KeyboardEvent) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              g.dispatchEvent(new MouseEvent('click'));
            }
          },
        },
      });
      g.append(
        el('rect', { width: s.width, height: s.height, rx: 7 }),
        el('rect', { class: 'bar-t', width: 4, height: s.height, rx: 2, fill: color(s.n.type as string) }),
      );
      if (live[s.n.id]) g.append(el('circle', { class: 'dot', cx: s.width - 9, cy: 9, r: 4 }));
      s.lines.forEach((l, i) => {
        g.append(el('text', { x: 12, y: 20 + i * 16, text: l }));
      });
      if (s.idLine) g.append(el('text', { class: 'nid', x: 12, y: 20 + s.lines.length * 16, text: s.idLine }));
      g.append(el('title', { text: `${s.n.label}${s.idLine ? ` (${s.idLine})` : ''}` }));
      gNodes.append(g);
    }
    svg.append(gEdges, gNodes);
    pan(svg, box);
    box.replaceChildren(svg);
    if (grouped)
      box.prepend(el('p', { class: 'hint', style: 'margin:8px 16px', text: `${view.nodes.length} items: grouped. A group opens on click.` }));
  }

  /** An activity in swimlanes, or a sequence with its lifelines: one diagram per process or flow (DEC-47). */
  function drawUml(kind: string, view: View, box: HTMLElement): void {
    const loose = new Set(looseOf(kind).map((l) => l.id));
    const groups = [...new Set(view.nodes.map((n) => n.group as string))].sort();
    const diagrams: Diagram[] = groups.map((g) => {
      const ns = view.nodes.filter((n) => n.group === g);
      const ids = new Set(ns.map((n) => n.id));
      const es = view.edges.filter((e) => ids.has(e.from) && ids.has(e.to));
      return kind === 'activity' ? layoutActivity(g, ns, es) : layoutSequence(g, ns, es);
    });
    const W = Math.max(400, ...diagrams.map((d) => d.width)) + 40;
    let H = 20;
    const svg = el('svg', { role: 'img', 'aria-label': `${kind} view` });
    const arrow = (p: { x: number; y: number }, q: { x: number; y: number }, open: boolean) => {
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      const l = [q.x - 8 * Math.cos(a - 0.4), q.y - 8 * Math.sin(a - 0.4)],
        r = [q.x - 8 * Math.cos(a + 0.4), q.y - 8 * Math.sin(a + 0.4)];
      return open
        ? el('path', { class: 'head', d: `M${l[0]},${l[1]} L${q.x},${q.y} L${r[0]},${r[1]}` })
        : el('polygon', { class: 'head solid', points: `${q.x},${q.y} ${l[0]},${l[1]} ${r[0]},${r[1]}` });
    };
    for (const d of diagrams) {
      const g = el('g', { class: `uml ${kind}`, transform: `translate(20,${H})` });
      const head = d.title.replace(/^(as-is|to-be|planned):/, (_m, s) => `${s} · `);
      g.append(el('text', { class: 'uml-title', x: 0, y: 14, text: head }));
      const body = el('g', { transform: 'translate(0,26)' });
      for (const l of d.lanes) {
        if (kind === 'activity')
          body.append(
            el('rect', { class: 'lane', x: l.x, y: 0, width: l.w, height: d.height }),
            el('text', { class: 'lane-label', x: l.x + l.w / 2, y: 22, 'text-anchor': 'middle', text: l.label }),
          );
        else body.append(el('line', { class: 'lifeline', x1: l.x + l.w / 2, y1: 40, x2: l.x + l.w / 2, y2: d.height }));
      }
      for (const f of d.frames)
        body.append(
          el('rect', { class: 'frame', x: f.x, y: f.y, width: f.w, height: f.h }),
          el('text', { class: 'frame-label', x: f.x + 6, y: f.y + 13, text: f.label }),
        );
      for (const ln of d.lines) {
        const dpath = ln.pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
        const p = ln.pts[ln.pts.length - 2],
          q = ln.pts[ln.pts.length - 1];
        const label = ln.e.label ? String(ln.e.label) : '';
        const lp =
          kind === 'sequence'
            ? { x: (ln.pts[0].x + q.x) / 2, y: ln.pts[0].y - 6 }
            : ln.back
              ? { x: ln.pts[1].x - 4, y: (ln.pts[1].y + ln.pts[2].y) / 2 }
              : { x: ln.pts[0].x + 6, y: ln.pts[0].y + 14 };
        const open = kind === 'sequence' ? ln.e.type !== 'sync' : false;
        body.append(
          el(
            'g',
            { class: `uml-edge ${ln.e.type}${ln.dashed ? ' dashed' : ''}` },
            el('path', { d: dpath }),
            ln.e.type === 'object-flow' ? null : arrow(p, q, open),
            label
              ? el('text', {
                  x: lp.x,
                  y: lp.y,
                  'text-anchor': kind === 'sequence' ? 'middle' : ln.back ? 'end' : 'start',
                  text: label.length > 48 ? `${label.slice(0, 47)}…` : label,
                })
              : null,
            el('title', { text: `${ln.e.from} → ${ln.e.to}${label ? `: ${label}` : ''}` }),
          ),
        );
      }
      for (const s of d.shapes) {
        const t = s.n.type as string;
        const cls = [
          'node',
          'uml-node',
          t,
          loose.has(s.n.id) || loose.has(String(s.n.group).split(':').pop()!) ? 'loose' : '',
          state.selected === s.n.id ? 'sel' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const n = el('g', {
          class: cls,
          'data-id': s.n.id,
          transform: `translate(${s.x},${s.y})`,
          tabindex: 0,
          role: 'button',
          'aria-label': String(s.n.label || t),
          on: {
            click: () => select(s.n.id),
            keydown: (ev: KeyboardEvent) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                select(s.n.id);
              }
            },
          },
        });
        if (t === 'initial') n.append(el('circle', { class: 'solid', cx: s.w / 2, cy: s.h / 2, r: s.w / 2 }));
        else if (t === 'final')
          n.append(
            el('circle', { cx: s.w / 2, cy: s.h / 2, r: s.w / 2 }),
            el('circle', { class: 'solid', cx: s.w / 2, cy: s.h / 2, r: s.w / 2 - 5 }),
          );
        else if (t === 'decision') n.append(el('polygon', { points: `${s.w / 2},0 ${s.w},${s.h / 2} ${s.w / 2},${s.h} 0,${s.h / 2}` }));
        else if (t === 'fork' || t === 'join') n.append(el('rect', { class: 'solid', width: s.w, height: s.h, rx: 2 }));
        else {
          n.append(el('rect', { width: s.w, height: s.h, rx: t === 'object' || t === 'participant' || t === 'actor' ? 2 : 12 }));
          const lines = wrap(s.n.label, Math.floor(s.w / 7)).slice(0, 2);
          lines.forEach((l, i) => {
            n.append(
              el('text', { x: s.w / 2, y: s.h / 2 + 4 + (i - (lines.length - 1) / 2) * 14 - (s.n.tool ? 5 : 0), 'text-anchor': 'middle', text: l }),
            );
          });
          if (s.n.tool) n.append(el('text', { class: 'tool-label', x: s.w / 2, y: s.h - 5, 'text-anchor': 'middle', text: String(s.n.tool) }));
        }
        if ((t === 'initial' || t === 'final') && s.n.label && s.n.label !== 'Ends')
          n.append(el('text', { class: 'side-label', x: s.w + 8, y: s.h / 2 + 4, text: String(s.n.label) }));
        n.append(el('title', { text: String(s.n.label || t) }));
        body.append(n);
      }
      g.append(body);
      svg.append(g);
      H += d.height + 70;
    }
    svg.setAttribute('width', String(W));
    svg.setAttribute('height', String(H));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    pan(svg, box);
    box.replaceChildren(svg);
  }

  /** Drag to pan, wheel with ctrl or ⌘ to zoom. */
  function pan(svg: HTMLElement, box: HTMLElement): void {
    let start: { x: number; y: number; l: number; t: number } | null = null,
      zoom = 1;
    const W = Number(svg.getAttribute('width')),
      H = Number(svg.getAttribute('height'));
    svg.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('.node')) return;
      start = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop };
      svg.classList.add('drag');
    });
    const { signal } = drawn;
    window.addEventListener(
      'pointermove',
      (e) => {
        if (start) {
          box.scrollLeft = start.l - (e.clientX - start.x);
          box.scrollTop = start.t - (e.clientY - start.y);
        }
      },
      { signal },
    );
    window.addEventListener(
      'pointerup',
      () => {
        start = null;
        svg.classList.remove('drag');
      },
      { signal },
    );
    svg.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        zoom = Math.min(3, Math.max(0.2, zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
        svg.setAttribute('width', String(W * zoom));
        svg.setAttribute('height', String(H * zoom));
      },
      { passive: false },
    );
  }

  function drawMatrices(view: View): HTMLElement | null {
    if (!view.matrix) return null;
    return el(
      'div',
      { class: 'matrices' },
      (view.matrix as Matrix[]).map((m) =>
        el(
          'section',
          { class: 'matrix' },
          el('h3', { text: m.title }),
          el(
            'div',
            { class: 'scroll' },
            el(
              'table',
              {},
              el(
                'thead',
                {},
                el(
                  'tr',
                  {},
                  el('th', { text: '' }),
                  m.cols.map((c) => el('th', { scope: 'col', text: c })),
                ),
              ),
              el(
                'tbody',
                {},
                m.rows.map((r, i) =>
                  el(
                    'tr',
                    {},
                    el('th', { scope: 'row', text: r }),
                    m.cells[i].map((c) => el('td', { class: /^(yes|own unit|own|no)$/.test(c) ? c : null, text: c })),
                  ),
                ),
              ),
            ),
          ),
          m.at ? el('a', { href: options.sourceBase + m.at, class: 'hint', text: `${m.at}:${m.line}` }) : null,
        ),
      ),
    );
  }

  function drawLoose(kind: string): HTMLElement | null {
    const list = looseOf(kind);
    if (!list.length) return null;
    return el(
      'section',
      { class: 'looselist' },
      el('h3', { text: `${list.length} ${L('loose', 'loose')}` }),
      el(
        'ul',
        {},
        list.map((l) =>
          el(
            'li',
            {},
            el('button', { class: 'tool', on: { click: () => select(l.id) }, text: l.says }),
            ' ',
            el('code', { text: l.id === l.says ? '' : `(${l.id})` }),
            ` ${l.message} · `,
            el('a', { href: options.sourceBase + l.at, text: `${l.at}:${l.line}` }),
          ),
        ),
      ),
    );
  }

  /** What a diff found removed: not in the view drawn, so listed under it. */
  function drawRemoved(kind: string): HTMLElement | null {
    const d = diffOf(kind);
    if (!d?.removed.length) return null;
    return el(
      'section',
      { class: 'looselist removed' },
      el('h3', { text: `${d.removed.length} ${L('removed', 'removed since the version compared')}` }),
      el(
        'ul',
        {},
        d.removed.map((n) => el('li', {}, el('span', { text: n.label }), ' ', el('code', { text: /^[a-z-]+:/.test(n.id) ? '' : `(${n.id})` }))),
      ),
    );
  }

  function draw() {
    drawn.abort();
    drawn = new AbortController();
    drawSide();
    const full = data.views[state.kind];
    // The prd view opens on modules and their PRDs; a PRD opens to its detail (FR-VEW-10).
    const level1 = (v: View): View => {
      const keep = new Set(v.nodes.filter((n) => n.level === 1).map((n) => n.id));
      return { ...v, nodes: v.nodes.filter((n) => keep.has(n.id)), edges: v.edges.filter((e) => keep.has(e.from) && keep.has(e.to)), matrix: null };
    };
    const view: View & { scope?: Scope } = state.id
      ? scopeView(full, state.id, state.depth)
      : state.kind === 'prd' && !full.empty
        ? level1(full)
        : full;
    const box = el('div', { class: 'canvas' });
    const id = el('input', {
      value: state.id,
      placeholder: L('scopePlaceholder', 'An ID, a group or a path'),
      'aria-label': 'Scope to',
      on: { change: (e: Event) => go({ id: (e.target as HTMLInputElement).value.trim() }) },
    });
    const depth = el('input', {
      class: 'depth',
      type: 'number',
      min: 1,
      max: 6,
      value: state.depth,
      'aria-label': 'Depth',
      on: { change: (e: Event) => go({ depth: Number((e.target as HTMLInputElement).value) || 1 }) },
    });
    main.replaceChildren(
      el(
        'div',
        { class: 'bar' },
        el('h2', { text: TITLES[state.kind] || state.kind }),
        el('span', {
          class: 'src',
          title: (full.sources || []).join('\n'),
          text:
            (full.sources || []).length > 3
              ? `${full.sources.slice(0, 2).join(' · ')} · and ${full.sources.length - 2} more`
              : (full.sources || []).join(' · '),
        }),
        el('span', { class: 'spacer' }),
        id,
        depth,
        state.id ? el('button', { on: { click: () => go({ id: '' }) }, text: L('wholeView', 'Whole view') }) : null,
      ),
      box,
    );
    const empty = full.empty as ViewEmpty | null;
    if (empty) {
      box.append(
        el(
          'div',
          { class: 'empty-view' },
          el('h3', { text: `Empty: no ${empty.artifact.replace(/`/g, '')}` }),
          el('p', { text: SHOWS[state.kind] + '.' }),
          el('p', { text: `It fills from ${empty.fill.replace(/`/g, '')}.` }),
        ),
      );
    } else if (state.id && view.scope && !view.scope.found) {
      box.append(
        el(
          'div',
          { class: 'empty-view' },
          el('h3', { text: `Nothing here is ${state.id}` }),
          el('p', { text: 'Try an ID, a group, or a file path of this view.' }),
        ),
      );
    } else if (view.nodes.length) {
      box.append(el('p', { class: 'hint', style: 'margin:16px', text: 'Laying out…' }));
      if (state.kind === 'activity' || state.kind === 'sequence') drawUml(state.kind, view, box);
      else
        drawGraph(state.kind, view, box).catch((e) =>
          box.replaceChildren(el('p', { class: 'hint', style: 'margin:16px', text: `The layout failed: ${e.message}` })),
        );
    }
    const extra = [drawMatrices(view), drawLoose(state.kind), drawRemoved(state.kind)].filter((x): x is HTMLElement => Boolean(x));
    if (extra.length)
      main.append(
        el('div', { style: view.nodes.length ? 'max-height:45%;overflow:auto;border-top:1px solid var(--line)' : 'overflow:auto;flex:1' }, extra),
      );
    if (!view.nodes.length && !full.empty && !extra.length) box.append(el('p', { class: 'hint', style: 'margin:16px', text: 'Nothing to draw.' }));
    drawDetail();
  }

  /** Marks an item and reads it on the right, without laying the graph out again. */
  function select(id: string): void {
    state.selected = id;
    for (const g of main.querySelectorAll<SVGElement>('.node')) g.classList.toggle('sel', g.dataset.id === id);
    drawDetail();
  }

  function drawDetail(): void {
    const view = data.views[state.kind];
    const n = view.nodes.find((x) => x.id === state.selected);
    if (!n) {
      detail.replaceChildren(el('p', { class: 'hint', text: `${SHOWS[state.kind]}. Click an item to read it as written.` }));
      return;
    }
    const skip = new Set(['id', 'label', 'type', 'at', 'line', 'fields', 'written']);
    const linkTo = (id: string): HTMLElement => {
      const t = view.nodes.find((x) => x.id === id);
      return el('button', { class: 'linkish', on: { click: () => select(id) }, text: t ? t.label : id });
    };
    const out = view.edges.filter((e) => e.from === n.id),
      inc = view.edges.filter((e) => e.to === n.id);
    const fields = n.fields as NodeField[] | undefined;
    detail.replaceChildren(
      ...[
        el('h3', { text: n.label }),
        /^[a-z]+:/.test(n.id) ? el('div', { class: 'id', text: n.type }) : el('div', { class: 'id', text: `${n.id} · ${n.type}` }),
        n.written ? el('div', { class: 'id' }, `${L('writtenAs', 'In the spec')}: `, el('code', { text: n.written })) : null,
        ...looseOf(state.kind)
          .filter((l) => l.id === n.id)
          .map((l) => el('div', { class: 'warn', text: `${L('looseOne', 'Loose')}: ${l.message} (${l.at}:${l.line})` })),
        live[n.id] ? el('div', { class: `live-note live-${live[n.id].state}`, text: live[n.id].label || live[n.id].state }) : null,
        options.links
          ? (() => {
              const ls = options.links(n) || [];
              return ls.length
                ? el(
                    'ul',
                    { class: 'links' },
                    ls.map((x) => el('li', {}, el('a', { href: x.href, text: x.label }))),
                  )
                : null;
            })()
          : null,
        el(
          'dl',
          {},
          Object.entries(n)
            .filter(([k, v]) => !skip.has(k) && v != null && v !== '' && !(Array.isArray(v) && !v.length))
            .flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: Array.isArray(v) ? v.join(' · ') : String(v) })]),
        ),
        fields?.length
          ? el(
              'table',
              {},
              el('thead', {}, el('tr', {}, el('th', { text: 'Field' }), el('th', { text: 'Type' }), el('th', { text: 'What it holds' }))),
              el(
                'tbody',
                {},
                fields.map((f) =>
                  el(
                    'tr',
                    {},
                    el('td', {}, el('code', { text: f.name, title: f.written || null })),
                    el('td', { text: f.type || '' }),
                    el('td', { text: f.holds }),
                  ),
                ),
              ),
            )
          : null,
        n.at
          ? el('p', {}, el('a', { href: options.sourceBase + n.at, text: `Open ${n.at}` }), el('span', { class: 'hint', text: ` · line ${n.line}` }))
          : null,
        out.length
          ? el(
              'div',
              {},
              el('strong', { text: 'To' }),
              el(
                'ul',
                {},
                out.map((e) => el('li', {}, `${e.type}${e.label ? ` (${e.label})` : ''} → `, linkTo(e.to))),
              ),
            )
          : null,
        inc.length
          ? el(
              'div',
              {},
              el('strong', { text: 'From' }),
              el(
                'ul',
                {},
                inc.map((e) => el('li', {}, linkTo(e.from), ` → ${e.type}${e.label ? ` (${e.label})` : ''}`)),
              ),
            )
          : null,
        el('p', {}, el('button', { class: 'tool', on: { click: () => go({ id: n.id, depth: state.depth }) }, text: 'Scope to it' })),
      ].filter((x): x is HTMLElement => Boolean(x)),
    );
  }

  if (useHash)
    window.addEventListener(
      'hashchange',
      () => {
        fromHash();
        draw();
      },
      { signal: mounted.signal },
    );
  const events = options.live && typeof EventSource !== 'undefined' ? new EventSource('/events') : null;
  if (events) events.onmessage = () => location.reload();
  draw();
  const destroy = () => {
    drawn.abort();
    mounted.abort();
    events?.close();
    root.replaceChildren();
  };
  return {
    go,
    get data() {
      return data;
    },
    destroy,
  };
}
