// The two views drawn as UML draws them, not as a layered graph (DEC-47): an activity in swimlanes, one
// column per role, with its initial node, decisions, forks, joins, objects and finals; a sequence with its
// lifelines, messages in order and fragments. Pure layout: it gives shapes; `mount` turns them into SVG.
import type { ViewEdge, ViewNode } from './common.js';

/** A shape to draw: its node, its box, and the lane or column it sits in. */
export interface Placed {
  n: ViewNode;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** A line to draw: its points, its edge, and whether it is dashed. */
export interface Line {
  e: ViewEdge;
  pts: { x: number; y: number }[];
  dashed: boolean;
  back: boolean;
}
/** One diagram laid out: its title, its lanes or participants, its shapes and lines, its size. */
export interface Diagram {
  group: string;
  title: string;
  lanes: { label: string; x: number; w: number }[];
  shapes: Placed[];
  lines: Line[];
  frames: { label: string; x: number; y: number; w: number; h: number }[];
  width: number;
  height: number;
}

const LANE = 240,
  ROW = 78,
  TOP = 56;
const SIZE: Record<string, [number, number]> = {
  initial: [20, 20],
  final: [24, 24],
  decision: [30, 30],
  fork: [140, 7],
  join: [140, 7],
  object: [130, 34],
  alternate: [170, 46],
  action: [180, 50],
};

/**
 * An activity in swimlanes. Each node's row is the longest forward path to it from the initial node, so
 * parallel steps share a row and an alternate sits beside the main path; an edge back to an earlier row
 * is a loop, drawn round the left of the lane.
 */
export function layoutActivity(group: string, nodes: ViewNode[], edges: ViewEdge[]): Diagram {
  const flow = edges.filter((e) => e.type === 'next');
  const out = new Map<string, ViewEdge[]>();
  for (const e of flow) (out.get(e.from) ?? out.set(e.from, []).get(e.from)!).push(e);
  const start = nodes.find((n) => n.type === 'initial');
  // Order: a depth-first walk from the start; an edge to a node still on the path is a loop.
  const order: string[] = [],
    seen = new Set<string>(),
    onPath = new Set<string>(),
    backs = new Set<ViewEdge>();
  const walk = (id: string) => {
    seen.add(id);
    onPath.add(id);
    for (const e of out.get(id) ?? []) {
      if (onPath.has(e.to)) backs.add(e);
      else if (!seen.has(e.to)) walk(e.to);
    }
    onPath.delete(id);
    order.unshift(id);
  };
  if (start) walk(start.id);
  for (const n of nodes) if (!seen.has(n.id) && n.type !== 'object') walk(n.id);
  const row = new Map<string, number>(order.map((id) => [id, 0]));
  for (const id of order) for (const e of out.get(id) ?? []) if (!backs.has(e)) row.set(e.to, Math.max(row.get(e.to) ?? 0, (row.get(id) ?? 0) + 1));
  // A node with no lane takes the lane of what leads to it.
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const lane = new Map<string, string>();
  for (const id of order) {
    const n = byId.get(id);
    const own = n?.lane as string | undefined;
    const from = flow.find((e) => e.to === id && lane.has(e.from));
    lane.set(id, own || (from ? lane.get(from.from)! : ''));
  }
  const lanes = [...new Set(order.map((id) => lane.get(id)!).filter((l) => l !== '' || order.length))];
  const laneIx = (l: string) => Math.max(0, lanes.indexOf(l));
  // Two shapes on one row and lane sit side by side.
  const slot = new Map<string, number>(),
    taken = new Map<string, number>();
  for (const id of order) {
    const k = `${row.get(id)}|${lane.get(id)}`;
    slot.set(id, taken.get(k) ?? 0);
    taken.set(k, (taken.get(k) ?? 0) + 1);
  }
  const widest = Math.max(1, ...taken.values());
  const laneW = LANE * Math.min(widest, 2);
  const shapes: Placed[] = [];
  const at = new Map<string, Placed>();
  for (const id of order) {
    const n = byId.get(id)!;
    const [w, h] = SIZE[n.type as string] ?? SIZE.action;
    const k = `${row.get(id)}|${lane.get(id)}`,
      count = taken.get(k)!,
      s = slot.get(id)!;
    const cx = laneIx(lane.get(id)!) * laneW + (laneW * (s + 1)) / (count + 1);
    const p = { n, x: cx - w / 2, y: TOP + row.get(id)! * ROW + (ROW - h) / 2 - 10, w, h };
    shapes.push(p);
    at.set(id, p);
  }
  // Objects: beside the step that leaves them, to its right.
  for (const e of edges.filter((x) => x.type === 'object-flow')) {
    const step = at.get(e.from),
      n = byId.get(e.to);
    if (!step || !n || at.has(n.id)) continue;
    const [w, h] = SIZE.object;
    const p = {
      n,
      x: step.x + step.w + 18,
      y: step.y + (step.h - h) / 2 + 18 * [...at.values()].filter((q) => q.n.type === 'object' && q.y >= step.y && q.y < step.y + step.h).length,
      w,
      h,
    };
    shapes.push(p);
    at.set(n.id, p);
  }
  const lines: Line[] = [];
  for (const e of edges) {
    const a = at.get(e.from),
      b = at.get(e.to);
    if (!a || !b) continue;
    if (e.type === 'object-flow') {
      lines.push({
        e,
        pts: [
          { x: a.x + a.w, y: a.y + a.h / 2 },
          { x: b.x, y: b.y + b.h / 2 },
        ],
        dashed: true,
        back: false,
      });
      continue;
    }
    const s = { x: a.x + a.w / 2, y: a.y + a.h },
      t = { x: b.x + b.w / 2, y: b.y };
    if (backs.has(e) || b.y <= a.y) {
      const gx = Math.min(a.x, b.x) - 22;
      lines.push({
        e,
        pts: [
          { x: a.x, y: a.y + a.h / 2 },
          { x: gx, y: a.y + a.h / 2 },
          { x: gx, y: b.y + b.h / 2 },
          { x: b.x, y: b.y + b.h / 2 },
        ],
        dashed: false,
        back: true,
      });
    } else if (Math.abs(s.x - t.x) < 1) lines.push({ e, pts: [s, t], dashed: false, back: false });
    else {
      const my = s.y + Math.min(18, (t.y - s.y) / 2);
      lines.push({ e, pts: [s, { x: s.x, y: my }, { x: t.x, y: my }, t], dashed: false, back: false });
    }
  }
  const width = Math.max(laneW, lanes.length * laneW) + 40;
  const height = TOP + (Math.max(0, ...row.values()) + 1) * ROW + 10;
  return { group, title: group, lanes: lanes.map((l, i) => ({ label: l || '—', x: i * laneW, w: laneW })), shapes, lines, frames: [], width, height };
}

const COL = 190,
  HEAD = 40,
  STEP = 42;

/** A sequence: one column per participant in order, one row per message, a frame per run of a fragment. */
export function layoutSequence(group: string, nodes: ViewNode[], edges: ViewEdge[]): Diagram {
  const title = String(nodes.find((n) => n.type === 'sequence')?.label ?? group);
  const parts = nodes.filter((n) => n.type === 'participant' || n.type === 'actor').sort((a, b) => Number(a.order) - Number(b.order));
  const col = new Map(parts.map((p, i) => [p.id, i]));
  const msgs = edges.filter((e) => col.has(e.from) && col.has(e.to)).sort((a, b) => Number(a.seq) - Number(b.seq));
  const cx = (id: string) => 20 + col.get(id)! * COL + COL / 2;
  const shapes: Placed[] = parts.map((n, i) => ({ n, x: 20 + i * COL + 15, y: 8, w: COL - 30, h: HEAD - 8 }));
  const y = (i: number) => HEAD + 34 + i * STEP;
  const lines: Line[] = msgs.map((e, i) => {
    const a = cx(e.from),
      b = cx(e.to);
    const pts =
      a === b
        ? [
            { x: a, y: y(i) - 8 },
            { x: a + 36, y: y(i) - 8 },
            { x: a + 36, y: y(i) + 8 },
            { x: a + 4, y: y(i) + 8 },
          ]
        : [
            { x: a, y: y(i) },
            { x: b + (b > a ? -4 : 4), y: y(i) },
          ];
    return { e, pts, dashed: e.type === 'reply', back: false };
  });
  const frames: Diagram['frames'] = [];
  for (let i = 0; i < msgs.length; ) {
    const f = msgs[i].fragment as string | undefined;
    let j = i;
    while (j + 1 < msgs.length && msgs[j + 1].fragment === f) j++;
    if (f) {
      const xs = msgs.slice(i, j + 1).flatMap((m) => [cx(m.from), cx(m.to)]);
      frames.push({ label: f, x: Math.min(...xs) - 70, y: y(i) - 30, w: Math.max(...xs) - Math.min(...xs) + 140, h: y(j) - y(i) + 44 });
    }
    i = j + 1;
  }
  const height = y(msgs.length) + 10;
  return {
    group,
    title,
    lanes: parts.map((p, i) => ({ label: String(p.label), x: 20 + i * COL, w: COL })),
    shapes,
    lines,
    frames,
    width: 40 + parts.length * COL,
    height,
  };
}
