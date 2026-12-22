// Every frame of a load or a navigation, region by region, and what moved (RULE-48, RULE-49, ARCH-28).
// RECORDER runs in the page from the document's start (addInitScript): on each animation frame it keeps
// the box of every region, whether it is fixed, the URL, and whether the screen is blank. judge() reads
// those frames once the page settled. CLS does not see a shift within 500 ms of a tap; this does.
//
// A region is an element with data-pedd-region="<name>": header, summary, actions, filters, list, dock,
// nav, or any name the product's screen anatomy uses. With none on the page, the landmarks stand in
// (header, nav, footer, search, toolbar, tablist) with main's first four blocks and its first list.
// data-pedd-may-move="<why>" declares one that may still move: reported, never failed.
// Boxes are the layout's (offsets, in the document): a transform or a scroll is not a move, as in CLS.
// The visual box is kept beside it: where a transform puts it, to tell how a screen entered (RULE-53).
// The screen that enters is [data-pedd-screen], or main's first block, kept as "@screen" and never judged.
// Source: OpenPEDD spec RULE-48 v1.0, RULE-49 v1.0, RULE-53 v1.0, ARCH-28 v1.0, ARCH-29 v1.0. Change those first, then this file.

export const RECORDER = `(() => {
  if (window.__peddFrames) return;
  const frames = window.__peddFrames = [];
  window.__peddRec = true;
  const LANDMARKS = 'header, nav, footer, [role=banner], [role=navigation], [role=search], [role=toolbar], [role=tablist], [role=contentinfo]';
  const LIST = '[role=list], ul, ol, table, [role=grid], [role=table], [role=feed]';
  const lay = (el) => { let x = 0, y = 0, n = el; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; };
  const shown = (el, b) => b[2] > 0 && b[3] > 0 && getComputedStyle(el).visibility !== 'hidden';
  const MARKED = '[aria-current=page], [aria-current=true], [aria-selected=true], [data-active], [data-state=active]';
  const snap = () => {
    const root = document.querySelector('main') || document.body;
    if (!root) return null;
    let els = [...document.querySelectorAll('[data-pedd-region]')].map((el) => [el.getAttribute('data-pedd-region') || 'region', el]);
    if (!els.length) {
      els = [...document.querySelectorAll(LANDMARKS)].filter((el) => !el.parentElement?.closest(LANDMARKS)).map((el) => [el.getAttribute('role') || el.tagName.toLowerCase(), el]);
      const main = document.querySelector('main');
      if (main) {
        [...main.children].slice(0, 4).forEach((el, i) => els.push(['main>' + (i + 1), el]));
        const list = main.querySelector(LIST); if (list) els.push(['list', list]);
      }
    }
    const screen = document.querySelector('[data-pedd-screen]') || document.querySelector('main')?.firstElementChild;
    if (screen) els.push(['@screen', screen]);
    const seen = {}, r = {};
    for (const [name, el] of els) {
      if (!el.isConnected || el.offsetParent === null && getComputedStyle(el).position !== 'fixed' && el !== document.body) continue;
      const b = lay(el);
      if (!shown(el, b)) continue;
      const rect = el.getBoundingClientRect(), sx = getComputedStyle(el).position === 'fixed' ? 0 : scrollX, sy = getComputedStyle(el).position === 'fixed' ? 0 : scrollY;
      seen[name] = (seen[name] || 0) + 1;
      const key = seen[name] > 1 ? name + '#' + seen[name] : name;
      const pos = getComputedStyle(el).position;
      r[key] = [b[0], b[1], b[2], b[3], pos === 'fixed' || pos === 'sticky' ? 1 : 0, el.getAttribute('data-pedd-may-move') || 0, Math.round(rect.x + sx), Math.round(rect.y + sy)];
    }
    const text = (root.innerText || '').trim().length;
    const media = root.querySelector('img, svg, canvas, video, [aria-busy=true], [data-pedd-region]');
    const m = window.__peddMarks ? Boolean(document.querySelector(window.__peddMarks)?.matches(MARKED)) : undefined;
    return { t: Math.round(performance.now()), u: location.pathname + location.search, vw: innerWidth, vh: innerHeight, r, blank: !text && !media, ...(m === undefined ? {} : { m }) };
  };
  const loop = () => { if (window.__peddRec) { const f = snap(); if (f) frames.push(f); } if (frames.length < 6000) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();`;

/** A region as RECORDER keeps it: layout box, fixed or sticky (1), why it may move (or 0), visual x and y. */
export type Region = [x: number, y: number, w: number, h: number, fixed: number, mayMove: string | number, vx?: number, vy?: number];
/** One frame as RECORDER keeps it. */
export interface Frame {
  t: number;
  u: string;
  vw: number;
  vh: number;
  r: Record<string, Region>;
  blank: boolean;
  m?: boolean;
}
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Judged {
  frames: number;
  ms: number;
  moved: { region: string; at: number; from: Box; to: Box }[];
  removed: { region: string; at: number; box: Box }[];
  late: { region: string; at: number; box: Box }[];
  blank: ({ at: number } | { more: number })[];
  mayMove: { region: string; why: string | number }[];
  animated?: string[];
  enters?: string;
  marksFirst?: string | true;
  ok?: boolean;
}

const box = (a: Region): Box => ({ x: a[0], y: a[1], w: a[2], h: a[3] });
const same = (a: Region, b: Region, tol: number) =>
  Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol && Math.abs(a[3] - b[3]) <= tol;

/**
 * What moved in frames from `since` (ms, the action's start; 0 for a load), once the URL is the final one
 * and the screen first shows. The list may grow down; what is above it or fixed holds its place.
 * lateMs: a region above the list or fixed that first shows later than this after the screen did had no
 * place held for it.
 */
export function judge(frames: Frame[], { since = 0, tol = 1, lateMs = 50 } = {}) {
  const all = frames.filter((f) => f.t >= since);
  if (!all.length) return { frames: 0, unverified: 'no frame was recorded' };
  const last = all[all.length - 1];
  // The screen the action lands on: from the last change of address, its first frame with a region.
  let from = all.length - 1;
  while (from > 0 && all[from - 1].u === last.u) from--;
  const at = all.findIndex((f, i) => i >= from && Object.keys(f.r).length);
  const win = at < 0 ? [] : all.slice(at);
  const out: Judged = { frames: win.length, ms: win.length ? last.t - win[0].t : 0, moved: [], removed: [], late: [], blank: [], mayMove: [] };
  if (!win.length) return out;
  const t0 = win[0].t;
  const list = last.r.list;
  const listTop = list ? list[1] : Infinity;
  const keys = new Set(win.flatMap((f) => Object.keys(f.r)).filter((k) => !k.startsWith('@')));
  for (const key of keys) {
    const seq = win.map((f) => f.r[key] ?? null);
    const first = seq.findIndex(Boolean);
    const a = seq[first]!;
    const fin = last.r[key] ?? null;
    const ref = fin ?? a;
    if (ref[5]) {
      out.mayMove.push({ region: key, why: ref[5] });
      continue;
    }
    const isList = key === 'list' || key.startsWith('list#');
    const fixed = Boolean(ref[4]);
    const below = !fixed && !isList && list && ref[1] >= list[1] + list[3] - tol;
    if (below) continue;
    if (!isList && (fixed || ref[1] + ref[3] <= listTop + tol || !list) && win[first].t - t0 > lateMs) {
      out.late.push({ region: key, at: win[first].t - t0, box: box(a) });
    }
    if (!fin) {
      const gone = seq.findLastIndex(Boolean) + 1;
      out.removed.push({ region: key, at: win[gone].t - t0, box: box(a) });
      continue;
    }
    for (let i = first + 1; i < seq.length; i++) {
      const b = seq[i];
      if (!b) continue;
      const moved = isList ? Math.abs(b[0] - a[0]) > tol || Math.abs(b[1] - a[1]) > tol || Math.abs(b[2] - a[2]) > tol : !same(a, b, tol);
      if (moved) {
        out.moved.push({ region: key, at: win[i].t - t0, from: box(a), to: box(b) });
        break;
      }
    }
  }
  // A blank frame counts from the action's start: the screen it left was showing.
  let shownOnce = false;
  for (const f of all) {
    if (!f.blank) shownOnce = true;
    else if (shownOnce) {
      out.blank.push({ at: f.t - all[0].t });
    }
  }
  if (out.blank.length > 3) out.blank = [...out.blank.slice(0, 3), { more: out.blank.length - 3 }];
  // Motion: what a transform moved away from its layout box, and how the screen entered (RULE-53).
  const off = (a: Region | undefined) => (a && a.length > 7 ? [a[6]! - a[0], a[7]! - a[1]] : [0, 0]);
  out.animated = [
    ...new Set(
      win.flatMap((f) =>
        Object.entries(f.r)
          .filter(([k]) => !k.startsWith('@') || k === '@screen')
          .filter(([, a]) => {
            const [dx, dy] = off(a);
            return Math.abs(dx) > 1 || Math.abs(dy) > 1;
          })
          .map(([k]) => k),
      ),
    ),
  ];
  const shifts = win.map((f) => off(f.r['@screen']));
  const mx = shifts.reduce((m, d) => (Math.abs(d[0]) > Math.abs(m) ? d[0] : m), 0),
    my = shifts.reduce((m, d) => (Math.abs(d[1]) > Math.abs(m) ? d[1] : m), 0);
  out.enters = Math.abs(mx) > 2 ? (mx > 0 ? 'right' : 'left') : Math.abs(my) > 2 ? (my > 0 ? 'up' : 'down') : 'still';
  if (all.some((f) => 'm' in f)) {
    const marked = all.findIndex((f) => f.m),
      arrived = all.findIndex((f) => f.u !== all[0].u);
    out.marksFirst =
      marked < 0
        ? 'never marked'
        : arrived < 0
          ? 'the address did not change'
          : marked <= arrived
            ? true
            : `marked ${all[marked].t - all[arrived].t} ms after the screen arrived`;
  }
  out.ok = !out.moved.length && !out.removed.length && !out.late.length && !out.blank.length;
  return out;
}

/** The frame nearest `ms` after the screen first showed: what the loading state draws. */
export function frameAt(frames: Frame[], ms: number) {
  const first = frames.find((f) => Object.keys(f.r).length);
  if (!first) return null;
  return frames.reduce((best, f) => (Math.abs(f.t - first.t - ms) < Math.abs(best.t - first.t - ms) ? f : best), first);
}

/**
 * The app against the design's board, at one width and theme: regions missing or extra, in another
 * order, edge to edge in one and not the other, or placed or sized apart past `px` (RULE-50).
 */
export function compare(
  app: Pick<Frame, 'vw' | 'r'> | null | undefined,
  ref: Pick<Frame, 'vw' | 'r'> | null | undefined,
  { px = 8, ratio = 0.25 } = {},
) {
  if (!app || !ref) return { unverified: !app ? 'the app recorded no frame' : 'the design recorded no frame' };
  const own = (r: Record<string, Region>) => Object.fromEntries(Object.entries(r).filter(([k]) => !k.startsWith('@')));
  const A = own(app.r),
    R = own(ref.r);
  const order = (r: Record<string, Region>) =>
    Object.keys(r)
      .filter((k) => !r[k][4])
      .sort((a, b) => r[a][1] - r[b][1] || r[a][0] - r[b][0]);
  const out: {
    missing: string[];
    extra: string[];
    order: { app: string[]; design: string[] } | null;
    differs: { region: string; why: string[] }[];
    ok?: boolean;
  } = { missing: Object.keys(R).filter((k) => !A[k]), extra: Object.keys(A).filter((k) => !R[k]), order: null, differs: [] };
  const common = (r: Record<string, Region>) => order(r).filter((k) => A[k] && R[k]);
  if (common(A).join() !== common(R).join()) out.order = { app: common(A), design: common(R) };
  const edge = (b: Region, vw: number) => b[0] <= 1 && b[0] + b[2] >= vw - 1;
  for (const k of Object.keys(R).filter((k) => A[k])) {
    const a = A[k],
      r = R[k],
      why: string[] = [];
    if (edge(r, ref.vw) !== edge(a, app.vw))
      why.push(edge(r, ref.vw) ? 'edge to edge in the design, inset in the app' : 'inset in the design, edge to edge in the app');
    else if (Math.abs(a[0] - r[0]) > px || Math.abs(a[2] - r[2]) > px) why.push(`x ${a[0]} w ${a[2]} in the app, x ${r[0]} w ${r[2]} in the design`);
    if (Boolean(a[4]) !== Boolean(r[4])) why.push(r[4] ? 'fixed in the design, scrolls in the app' : 'scrolls in the design, fixed in the app');
    if (Math.abs(a[3] - r[3]) > Math.max(px, r[3] * ratio)) why.push(`${a[3]} px tall in the app, ${r[3]} in the design`);
    if (why.length) out.differs.push({ region: k, why });
  }
  out.ok = !out.missing.length && !out.extra.length && !out.order && !out.differs.length;
  return out;
}
