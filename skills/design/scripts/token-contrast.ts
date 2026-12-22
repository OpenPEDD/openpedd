#!/usr/bin/env node
// Every pair of tokens that meets on screen, checked for contrast in every theme, at the token level:
// a failing pair fails in every component that uses it, so it is fixed once, in the token (MKT-06).
// Reads CSS custom properties per theme (:root, .dark, [data-theme=…], @media (prefers-color-scheme:
// dark)) or DTCG token files, resolves var() and {aliases}, and converts hex, rgb(), hsl() (also the
// bare "222 84% 5%" triplets), oklch(), oklab() and color-mix() to sRGB. A translucent color is laid
// over what it sits on: the text over its background, a background over "background".
//
//   node token-contrast.ts <globals.css | tokens.json>... [--theme dark=tokens.dark.json]
//                           [--pairs <brand roles.md | pairs.json>] [--pair fg:bg[:3]]...
//                           [--ramps] [--ramp <name>]... [--baseline <previous --json>] [--fail] [--json]
//
// The pairs are the ones the Brand System declares (--pairs: its roles' table, each row a text or mark
// token, the token it sits on and, optionally, the ratio it needs; or a JSON list of "fg:bg[:need]").
// Without them, the naming convention: "<x>-contrast" on "<x>" when the theme has it (the ink on the
// solid), else "<x>-foreground" on "<x>" (shadcn); "foreground" and "muted-foreground" on "background";
// "input" and "ring" on "background" at 3:1 (WCAG 1.4.11); in DTCG, "on-<x>" or "<x>.on" on "<x>".
// What the convention cannot pair is listed apart, to declare. --pair adds one (4.5 unless given). A
// token that only points at another (Tailwind's --color-x: var(--x)) is the same token: counted once.
// --ramps reads every tone ramp (Tailwind's 50 to 950, Radix's 1 to 12: steps of 50 or more, or nine
// steps or more; a short numbered set such as chart-1 to chart-5 is a categorical palette, not a
// ramp) and --ramp names one: whether its lightness moves without a step back, and from which step it
// reads as text (4.5:1) or as a border or icon (3:1) on its lightest and darkest step (DEC-38).
// --baseline takes the base's --json output: a pair fails only when it is new or worse than there; the
// rest are marked as predating the change. --fail exits 1 when a pair fails. Zero dependencies, Node 22.18+.
// Source: OpenPEDD design skill, RULE-33 v1.0, ARCH-25 v1.3, WCAG 2.2 (1.4.3, 1.4.11), MKT-06 v1.1.
import { existsSync, readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const many = (n: string): string[] => args.flatMap((a, i) => (a === `--${n}` ? [args[i + 1]] : []));
const VALUED = new Set(['--theme', '--pair', '--pairs', '--ramp', '--baseline']);
const one = (n: string) => many(n)[0];
const inputs = args.filter((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1]));
if (!inputs.length && !many('theme').length) {
  console.error(
    'usage: node token-contrast.ts <globals.css | tokens.json>... [--theme dark=file.json] [--pairs file] [--pair fg:bg[:3]] [--ramps] [--ramp name] [--baseline base.json] [--fail] [--json]',
  );
  process.exit(2);
}

// ---- colors → sRGB 0..255 -------------------------------------------------------------------
const clamp = (x: number) => Math.min(255, Math.max(0, Math.round(x)));
const fromLinear = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function oklabToRgb(L: number, a: number, b: number): number[] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => clamp(fromLinear(c)));
}
function hslToRgb(h: number, s: number, l: number): number[] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12,
    a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => clamp(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))));
}
const num = (v: string, scale = 1) => (String(v).endsWith('%') ? (parseFloat(v) / 100) * scale : parseFloat(v));
function rgbToOklab([r, g, b]: number[]): number[] {
  const lin = (c: number) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B),
    m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B),
    s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
// The alpha after a slash or a fourth value: 0.5, 50 %.
const alphaOf = (v: string) => {
  const m = v.match(/\/\s*([\d.]+%?)\s*\)$/) ?? v.match(/^rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+%?)\s*\)$/);
  return m ? num(m[1]) : 1;
};
// Splits a function's arguments at its top-level commas.
const topArgs = (inner: string) => {
  const out: string[] = [];
  let depth = 0,
    cur = '';
  for (const c of inner) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && !depth) {
      out.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  out.push(cur.trim());
  return out;
};
// A color as [r, g, b, a], 0..255 and 0..1.
function parseColor(raw: string): number[] | null {
  const v = String(raw).trim().toLowerCase();
  let m: RegExpMatchArray | null;
  if (v === 'transparent') return [0, 0, 0, 0];
  if ((m = v.match(/^color-mix\(\s*in\s+([\w-]+)\s*,(.*)\)$/))) {
    const [a, b] = topArgs(m[2]).map((x) => {
      const p = x.match(/^(.*?)\s+([\d.]+)%$/);
      return p ? { c: parseColor(p[1]), p: +p[2] / 100 } : { c: parseColor(x), p: null };
    });
    if (!a?.c || !b?.c) return null;
    let pa = a.p ?? (b.p != null ? 1 - b.p : 0.5),
      pb = b.p ?? 1 - pa;
    const sum = pa + pb;
    pa /= sum;
    pb /= sum;
    const alpha = a.c[3] * pa + b.c[3] * pb;
    // Premultiplied by alpha, as CSS mixes; oklab for oklab and oklch, sRGB otherwise.
    if (/^ok/.test(m[1])) {
      const [la, lb] = [rgbToOklab(a.c), rgbToOklab(b.c)];
      const mix = [0, 1, 2].map((i) => (alpha ? (la[i] * a.c![3] * pa + lb[i] * b.c![3] * pb) / alpha : 0));
      return [...oklabToRgb(...(mix as [number, number, number])), alpha];
    }
    return [...[0, 1, 2].map((i) => clamp(alpha ? (a.c![i] * a.c![3] * pa + b.c![i] * b.c![3] * pb) / alpha : 0)), alpha];
  }
  if ((m = v.match(/^#([0-9a-f]{3,8})$/))) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    return [...[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
  }
  if ((m = v.match(/^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/)))
    return [...[m[1], m[2], m[3]].map((x) => clamp(num(x, 255))), alphaOf(v)];
  if ((m = v.match(/^(?:hsla?\()?\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/))) return [...hslToRgb(+m[1], +m[2], +m[3]), alphaOf(v)];
  if ((m = v.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+(-?[\d.]+|none)/))) {
    const L = num(m[1]),
      C = num(m[2], 0.4),
      H = m[3] === 'none' ? 0 : (+m[3] * Math.PI) / 180;
    return [...oklabToRgb(L, C * Math.cos(H), C * Math.sin(H)), alphaOf(v)];
  }
  if ((m = v.match(/^oklab\(\s*([\d.]+%?)\s+(-?[\d.]+%?)\s+(-?[\d.]+%?)/)))
    return [...oklabToRgb(num(m[1]), num(m[2], 0.4), num(m[3], 0.4)), alphaOf(v)];
  if (v === 'white') return [255, 255, 255, 1];
  if (v === 'black') return [0, 0, 0, 1];
  return null;
}
const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => clamp(top[i] * top[3] + under[i] * (1 - top[3]))).concat(1);
const lum = (rgb: number[]) =>
  rgb
    .slice(0, 3)
    .map((c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    })
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const hex = (rgb: number[]) =>
  `#${rgb
    .slice(0, 3)
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`;

// ---- themes: name → Map(token → raw value) --------------------------------------------------
const themes = new Map<string, Map<string, string>>();
const theme = (name: string) => themes.get(name) ?? themes.set(name, new Map()).get(name)!;
function readCss(text: string) {
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const media = /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?\})\s*\}/g;
  for (const m of text.matchAll(media)) for (const b of m[1].matchAll(/([^{}]+)\{([^{}]*)\}/g)) addBlock('dark', b[2]);
  text = text.replace(media, '');
  for (const b of text.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const sel = b[1].trim();
    const name = /^:root$|^html$|^:host$/.test(sel) ? 'light' : sel.match(/^(?:\.|\[data-theme=["']?)([\w-]+)/)?.[1];
    if (name && /--[\w-]+\s*:/.test(b[2])) addBlock(name === 'root' ? 'light' : name, b[2]);
  }
}
function addBlock(name: string, body: string) {
  for (const d of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);?/g)) theme(name).set(d[1], d[2].trim());
}
function readDtcg(obj: Record<string, unknown>, name: string, path: string[] = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && '$value' in v)
      theme(name).set([...path, k].join('.'), typeof v.$value === 'string' ? v.$value : JSON.stringify(v.$value));
    else if (v && typeof v === 'object') readDtcg(v as Record<string, unknown>, name, [...path, k]);
  }
}
for (const f of inputs) {
  const t = readFileSync(f, 'utf8');
  f.endsWith('.json') ? readDtcg(JSON.parse(t), 'light') : readCss(t);
}
for (const t of many('theme')) {
  const [name, f] = t.split('=');
  const text = readFileSync(f, 'utf8');
  f.endsWith('.json') ? readDtcg(JSON.parse(text), name) : readCss(text);
}
if (!themes.size) {
  console.error('not run: no tokens found');
  process.exit(3);
}

// A value through var() and {aliases}, the theme first, then the base theme.
const base = themes.get('light') ?? [...themes.values()][0];
function resolve(name: string, t: Map<string, string>, seen = new Set<string>()): string | null {
  if (seen.has(name)) return null;
  seen.add(name);
  let v = t.get(name) ?? base.get(name);
  if (v == null) return null;
  v = v.replace(/var\(\s*--([\w-]+)\s*(?:,\s*([^)]+))?\)/g, (_: string, n: string, fb: string | undefined) => resolve(n, t, seen) ?? fb ?? '');
  v = v.replace(/^\{([^}]+)\}$/, (_: string, n: string) => resolve(n, t, seen) ?? '');
  return v;
}

// ---- pairs ----------------------------------------------------------------------------------
const all = new Set([...themes.values()].flatMap((t) => [...t.keys()]));
// A token whose every value only points at another one is that token (Tailwind 4's --color-x: var(--x)).
const aliasOf = (n: string) => {
  const vals = [...themes.values()].map((t) => t.get(n)).filter((v) => v != null);
  const to = vals[0]?.match(/^var\(\s*--([\w-]+)\s*\)$/)?.[1];
  return to && vals.every((v) => v === vals[0]) && all.has(to) ? to : null;
};
const names = new Set([...all].filter((n) => !aliasOf(n)));
const canon = (n: string) => (names.has(n) ? n : (aliasOf(n) ?? n));
const pairs = new Map<string, { fg: string; bg: string; need: number }>(),
  unpaired: string[] = [];
const add = (fg: string, bg: string, need = 4.5) => {
  [fg, bg] = [canon(fg), canon(bg)];
  if (names.has(fg) && names.has(bg)) pairs.set(`${fg}|${bg}`, { fg, bg, need });
};
const declared = one('pairs');
if (declared) {
  if (!existsSync(declared)) {
    console.error(`not run: no pairs file at ${declared}`);
    process.exit(2);
  }
  const text = readFileSync(declared, 'utf8');
  const rows = declared.endsWith('.json')
    ? JSON.parse(text).map((p: string | { fg: string; bg: string; need?: number }) => (typeof p === 'string' ? p.split(':') : [p.fg, p.bg, p.need]))
    : text
        .split('\n')
        .map((l) =>
          [...l.matchAll(/`([^`]+)`/g)]
            .map((m) => m[1].replace(/^--/, ''))
            .slice(0, 2)
            .concat(l.match(/\|\s*([\d.]+)(?::1)?\s*\|?\s*$/)?.[1] ?? []),
        )
        .filter((c) => c.length >= 2);
  for (const [fg, bg, need] of rows) {
    if (!names.has(canon(fg)) || !names.has(canon(bg))) unpaired.push(`${fg} on ${bg}: not in the theme`);
    else add(fg, bg, need ? +need : 4.5);
  }
} else {
  for (const n of names) {
    const m = n.match(/^(.*)-(foreground|contrast)$/);
    if (m) {
      const bg = m[1] === '' ? 'background' : m[1];
      // Where the theme has <x>-contrast, that is the ink on <x>; <x>-foreground sits on something else.
      if (m[2] === 'contrast' || !names.has(`${m[1]}-contrast`)) add(n, bg);
      else unpaired.push(`${n}: ${m[1]}-contrast is the ink on ${bg}; declare what ${n} sits on`);
    }
    const seg = n.split('.'),
      last = seg.at(-1)!,
      parent = seg.slice(0, -1);
    const on = last.match(/^on-?(.+)$/i);
    if (on && seg.length > 1) add(n, [...parent, on[1][0].toLowerCase() + on[1].slice(1)].join('.'));
    else if (last === 'on' && parent.length)
      for (const b of [parent.join('.'), [...parent, 'default'].join('.'), [...parent, 'bg'].join('.')]) add(n, b);
  }
  add('foreground', 'background');
  add('muted-foreground', 'background');
  add('input', 'background', 3);
  add('ring', 'background', 3);
}
for (const p of many('pair')) {
  const [fg, bg, need] = p.split(':');
  add(fg, bg, need ? +need : 4.5);
}

interface Row {
  theme: string;
  fg: string;
  bg: string;
  need: number;
  ratio: number | null;
  why?: string;
  colors?: string;
  against?: string;
}
const rows: Row[] = [];
for (const [tname, t] of themes) {
  const page = parseColor(resolve('background', t) ?? '#fff') ?? [255, 255, 255, 1];
  for (const { fg, bg, need } of pairs.values()) {
    const [a, b] = [resolve(fg, t), resolve(bg, t)];
    let [ca, cb] = [a && parseColor(a), b && parseColor(b)];
    if (!ca || !cb) {
      rows.push({ theme: tname, fg, bg, need, ratio: null, why: `unreadable: ${!ca ? `${fg} = ${a}` : `${bg} = ${b}`}` });
      continue;
    }
    if (cb[3] < 1) cb = over(cb, page[3] < 1 ? over(page, [255, 255, 255, 1]) : page);
    if (ca[3] < 1) ca = over(ca, cb);
    rows.push({ theme: tname, fg, bg, need, ratio: Math.round(ratio(ca, cb) * 100) / 100, colors: `${hex(ca)} on ${hex(cb)}` });
  }
}
// Against the base: a pair fails only when it is new or worse; the rest predate the change.
const baseline: { rows?: Row[] } | null = one('baseline') ? JSON.parse(readFileSync(one('baseline'), 'utf8')) : null;
const before = new Map<string, Row>((baseline?.rows ?? []).map((r) => [`${r.theme}|${r.fg}|${r.bg}`, r]));
for (const r of rows) {
  if (!baseline || r.ratio === null || r.ratio >= r.need) continue;
  const b = before.get(`${r.theme}|${r.fg}|${r.bg}`);
  r.against = !b || b.ratio === null ? 'new' : b.ratio >= b.need ? 'newly failing' : r.ratio < b.ratio - 0.01 ? 'worse' : 'predates';
}
const below = rows.filter((r) => r.ratio !== null && r.ratio < r.need);
const failing = below.filter((r) => r.against !== 'predates');

// Ramps: every token whose name ends in a number, grouped by what comes before it.
interface RampStep {
  name: string;
  step: number;
  rgb: number[];
}
const ramps: {
  theme: string;
  ramp: string;
  steps: number;
  back: number[];
  onLightest: { bg: number; text: number | string; mark: number | string };
  onDarkest: { bg: number; text: number | string; mark: number | string };
}[] = [];
if (args.includes('--ramps')) {
  const groups = new Map<string, { name: string; step: number }[]>();
  for (const n of names) {
    const m = n.match(/^(.*?)[-.](\d+)$/);
    if (m) (groups.get(m[1]) ?? groups.set(m[1], []).get(m[1])!).push({ name: n, step: +m[2] });
  }
  const named = many('ramp');
  // A tone ramp: declared, or steps of 50 and more (50…950), or nine steps or more (Radix's 1…12).
  const isRamp = (hue: string, steps: { name: string; step: number }[]) =>
    named.length ? named.includes(hue) : steps.length >= 5 && (steps.some((s) => s.step >= 50) || steps.length >= 9);
  for (const [tname, t] of themes) {
    for (const [hue, steps] of groups) {
      if (!isRamp(hue, steps)) continue;
      const list = steps
        .sort((a, b) => a.step - b.step)
        .map((s) => ({ ...s, rgb: parseColor(resolve(s.name, t) ?? '') }))
        .filter((s) => s.rgb) as RampStep[];
      if (list.length < 5) continue;
      const L = list.map((s) => lum(s.rgb));
      const dir = Math.sign(L.at(-1)! - L[0]);
      const back = list
        .slice(1)
        .filter((_s, i) => Math.sign(L[i + 1] - L[i]) === -dir && Math.abs(L[i + 1] - L[i]) > 0.002)
        .map((s) => s.step);
      const lightest = list[L.indexOf(Math.max(...L))],
        darkest = list[L.indexOf(Math.min(...L))];
      const first = (bg: RampStep, need: number) => list.filter((s) => s !== bg).find((s) => ratio(s.rgb, bg.rgb) >= need)?.step ?? '—';
      const lastFromDark = (need: number) =>
        [...list]
          .reverse()
          .filter((s) => s !== darkest)
          .find((s) => ratio(s.rgb, darkest.rgb) >= need)?.step ?? '—';
      ramps.push({
        theme: tname,
        ramp: hue,
        steps: list.length,
        back,
        onLightest: { bg: lightest.step, text: first(lightest, 4.5), mark: first(lightest, 3) },
        onDarkest: { bg: darkest.step, text: lastFromDark(4.5), mark: lastFromDark(3) },
      });
    }
  }
}
// No process.exit after writing: piped stdout is flushed only when the process ends on its own.
if (args.includes('--json'))
  console.log(
    JSON.stringify({
      themes: [...themes.keys()],
      pairs: pairs.size,
      from: declared ? 'declared' : 'convention',
      failing: failing.length,
      predating: below.length - failing.length,
      unpaired,
      rows,
      ramps,
    }),
  );
else {
  console.log(
    `# Token contrast\n\n${pairs.size} pairs (${declared ? `declared in ${declared}` : 'by the naming convention'}) × ${themes.size} theme(s) (${[...themes.keys()].join(', ')}) · ${failing.length} failing${baseline ? ` · ${below.length - failing.length} predating the change` : ''} · ${rows.filter((r) => r.ratio === null).length} unreadable\n`,
  );
  console.log('| Theme | Text or mark | On | Ratio | Needs | |\n|---|---|---|---|---|---|');
  for (const r of rows.sort((x, y) => (x.ratio ?? 99) - (y.ratio ?? 99)))
    console.log(
      `| ${r.theme} | \`${r.fg}\` | \`${r.bg}\` | ${r.ratio ?? '—'} ${r.colors ? `(${r.colors})` : ''} | ${r.need} | ${r.ratio === null ? `not read: ${r.why}` : r.ratio >= r.need ? 'passes' : r.against === 'predates' ? 'fails, predates the change' : `**fails**${r.against ? `, ${r.against}` : ''}`} |`,
    );
  if (unpaired.length)
    console.log(`\n## Not paired: declare these in the Brand System's roles (--pairs)\n\n${unpaired.map((u) => `- ${u}`).join('\n')}`);
}
if (ramps.length && !args.includes('--json')) {
  console.log(
    `\n## Ramps\n\nRead the step for its job (color.md), and check it here: the same step number differs by hue.\n\n| Theme | Ramp | Steps | Steps back | Text (4.5) on its lightest | Border or icon (3) on its lightest | Text on its darkest, up to | Border or icon on its darkest, up to |\n|---|---|---|---|---|---|---|---|`,
  );
  for (const r of ramps)
    console.log(
      `| ${r.theme} | \`${r.ramp}\` | ${r.steps} | ${r.back.length ? `**${r.back.join(', ')}**` : '0'} | from ${r.onLightest.text} (on ${r.onLightest.bg}) | from ${r.onLightest.mark} | ${r.onDarkest.text} (on ${r.onDarkest.bg}) | ${r.onDarkest.mark} |`,
    );
}
if (args.includes('--fail') && failing.length) process.exitCode = 1;
