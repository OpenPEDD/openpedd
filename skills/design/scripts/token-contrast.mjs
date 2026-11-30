#!/usr/bin/env node
// Every pair of tokens that meets on screen, checked for contrast in every theme, at the token level:
// a failing pair fails in every component that uses it, so it is fixed once, in the token (MKT-06).
// Reads CSS custom properties per theme (:root, .dark, [data-theme=…], @media (prefers-color-scheme:
// dark)) or DTCG token files, resolves var() and {aliases}, and converts hex, rgb(), hsl() (also the
// bare "222 84% 5%" triplets), oklch() and oklab() to sRGB.
//
//   node token-contrast.mjs <globals.css | tokens.json>... [--theme dark=tokens.dark.json]
//                           [--pair fg:bg[:3]]... [--ramps] [--fail] [--json]
//
// Pairs: every "<x>-foreground" on "<x>", and "foreground" on "background" (the shadcn convention);
// "muted-foreground" also on "background"; "input" and "ring" on "background" at 3:1 (WCAG 1.4.11);
// in DTCG, every "on-<x>" or "<x>.on" on "<x>". --pair adds one (threshold 4.5 unless given).
// --ramps also reads every ramp (tokens named <hue>-<step> or <hue>.<step>, five steps or more): whether
// its lightness moves without a step back, and from which step it reads as text (4.5:1) or as a border
// or icon (3:1) on its lightest and on its darkest step (DEC-38: never assume it from the number).
// --fail exits 1 when a pair fails, for a test or CI. Zero dependencies, Node 18+.
// Source: OpenPEDD design skill, RULE-33 v1.0, WCAG 2.2 (1.4.3, 1.4.11), MKT-06 v1.1.
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const many = (n) => args.flatMap((a, i) => (a === `--${n}` ? [args[i + 1]] : []));
const VALUED = new Set(['--theme', '--pair']);
const inputs = args.filter((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1]));
if (!inputs.length && !many('theme').length) { console.error('usage: node token-contrast.mjs <globals.css | tokens.json>... [--theme dark=file.json] [--pair fg:bg[:3]] [--fail] [--json]'); process.exit(2); }

// ---- colors → sRGB 0..255 -------------------------------------------------------------------
const clamp = (x) => Math.min(255, Math.max(0, Math.round(x)));
const fromLinear = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function oklabToRgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => clamp(fromLinear(c)));
}
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => clamp(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))));
}
const num = (v, scale = 1) => (String(v).endsWith('%') ? (parseFloat(v) / 100) * scale : parseFloat(v));
function parseColor(raw) {
  const v = String(raw).trim().toLowerCase();
  let m;
  if ((m = v.match(/^#([0-9a-f]{3,8})$/))) {
    let h = m[1]; if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  if ((m = v.match(/^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/))) return [m[1], m[2], m[3]].map((x) => clamp(num(x, 255)));
  if ((m = v.match(/^(?:hsla?\()?\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/))) return hslToRgb(+m[1], +m[2], +m[3]);
  if ((m = v.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+(-?[\d.]+|none)/))) {
    const L = num(m[1]), C = num(m[2], 0.4), H = m[3] === 'none' ? 0 : (+m[3] * Math.PI) / 180;
    return oklabToRgb(L, C * Math.cos(H), C * Math.sin(H));
  }
  if ((m = v.match(/^oklab\(\s*([\d.]+%?)\s+(-?[\d.]+%?)\s+(-?[\d.]+%?)/))) return oklabToRgb(num(m[1]), num(m[2], 0.4), num(m[3], 0.4));
  if (v === 'white') return [255, 255, 255];
  if (v === 'black') return [0, 0, 0];
  return null;
}
const lum = (rgb) => rgb.map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (rgb) => `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`;

// ---- themes: name → Map(token → raw value) --------------------------------------------------
const themes = new Map();
const theme = (name) => themes.get(name) ?? themes.set(name, new Map()).get(name);
function readCss(text) {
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
function addBlock(name, body) { for (const d of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);?/g)) theme(name).set(d[1], d[2].trim()); }
function readDtcg(obj, name, path = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && '$value' in v) theme(name).set([...path, k].join('.'), typeof v.$value === 'string' ? v.$value : JSON.stringify(v.$value));
    else if (v && typeof v === 'object') readDtcg(v, name, [...path, k]);
  }
}
for (const f of inputs) { const t = readFileSync(f, 'utf8'); f.endsWith('.json') ? readDtcg(JSON.parse(t), 'light') : readCss(t); }
for (const t of many('theme')) { const [name, f] = t.split('='); const text = readFileSync(f, 'utf8'); f.endsWith('.json') ? readDtcg(JSON.parse(text), name) : readCss(text); }
if (!themes.size) { console.error('not run: no tokens found'); process.exit(3); }

// A value through var() and {aliases}, the theme first, then the base theme.
const base = themes.get('light') ?? [...themes.values()][0];
function resolve(name, t, seen = new Set()) {
  if (seen.has(name)) return null; seen.add(name);
  let v = t.get(name) ?? base.get(name); if (v == null) return null;
  v = v.replace(/var\(\s*--([\w-]+)\s*(?:,\s*([^)]+))?\)/g, (_, n, fb) => resolve(n, t, seen) ?? fb ?? '');
  v = v.replace(/^\{([^}]+)\}$/, (_, n) => resolve(n, t, seen) ?? '');
  return v;
}

// ---- pairs ----------------------------------------------------------------------------------
const names = new Set([...themes.values()].flatMap((t) => [...t.keys()]));
const pairs = new Map();
const add = (fg, bg, need = 4.5) => { if (names.has(fg) && names.has(bg)) pairs.set(`${fg}|${bg}`, { fg, bg, need }); };
for (const n of names) {
  const m = n.match(/^(.*)-foreground$/); if (m) add(n, m[1] === '' ? 'background' : m[1]);
  const seg = n.split('.'), last = seg.at(-1), parent = seg.slice(0, -1);
  const on = last.match(/^on-?(.+)$/i);
  if (on && seg.length > 1) add(n, [...parent, on[1][0].toLowerCase() + on[1].slice(1)].join('.'));
  else if (last === 'on' && parent.length) for (const b of [parent.join('.'), [...parent, 'default'].join('.'), [...parent, 'bg'].join('.')]) add(n, b);
}
add('foreground', 'background'); add('muted-foreground', 'background');
add('input', 'background', 3); add('ring', 'background', 3);
for (const p of many('pair')) { const [fg, bg, need] = p.split(':'); pairs.set(`${fg}|${bg}`, { fg, bg, need: need ? +need : 4.5 }); }

const rows = [];
for (const [tname, t] of themes) {
  for (const { fg, bg, need } of pairs.values()) {
    const [a, b] = [resolve(fg, t), resolve(bg, t)];
    const [ca, cb] = [a && parseColor(a), b && parseColor(b)];
    if (!ca || !cb) { rows.push({ theme: tname, fg, bg, need, ratio: null, why: `unreadable: ${!ca ? `${fg} = ${a}` : `${bg} = ${b}`}` }); continue; }
    rows.push({ theme: tname, fg, bg, need, ratio: Math.round(ratio(ca, cb) * 100) / 100, colors: `${hex(ca)} on ${hex(cb)}` });
  }
}
const failing = rows.filter((r) => r.ratio !== null && r.ratio < r.need);

// Ramps: every token whose name ends in a number, grouped by what comes before it.
const ramps = [];
if (args.includes('--ramps')) {
  const groups = new Map();
  for (const n of names) { const m = n.match(/^(.*?)[-.](\d+)$/); if (m) (groups.get(m[1]) ?? groups.set(m[1], []).get(m[1])).push({ name: n, step: +m[2] }); }
  for (const [tname, t] of themes) {
    for (const [hue, steps] of groups) {
      if (steps.length < 5) continue;
      const list = steps.sort((a, b) => a.step - b.step).map((s) => ({ ...s, rgb: parseColor(resolve(s.name, t) ?? '') })).filter((s) => s.rgb);
      if (list.length < 5) continue;
      const L = list.map((s) => lum(s.rgb));
      const dir = Math.sign(L.at(-1) - L[0]);
      const back = list.slice(1).filter((s, i) => Math.sign(L[i + 1] - L[i]) === -dir && Math.abs(L[i + 1] - L[i]) > 0.002).map((s) => s.step);
      const lightest = list[L.indexOf(Math.max(...L))], darkest = list[L.indexOf(Math.min(...L))];
      const first = (bg, need) => list.filter((s) => s !== bg).find((s) => ratio(s.rgb, bg.rgb) >= need)?.step ?? '—';
      const lastFromDark = (need) => [...list].reverse().filter((s) => s !== darkest).find((s) => ratio(s.rgb, darkest.rgb) >= need)?.step ?? '—';
      ramps.push({ theme: tname, ramp: hue, steps: list.length, back, onLightest: { bg: lightest.step, text: first(lightest, 4.5), mark: first(lightest, 3) }, onDarkest: { bg: darkest.step, text: lastFromDark(4.5), mark: lastFromDark(3) } });
    }
  }
}
// No process.exit after writing: piped stdout is flushed only when the process ends on its own.
if (args.includes('--json')) console.log(JSON.stringify({ themes: [...themes.keys()], pairs: pairs.size, failing: failing.length, rows, ramps }));
else {
  console.log(`# Token contrast\n\n${pairs.size} pairs × ${themes.size} theme(s) (${[...themes.keys()].join(', ')}) · ${failing.length} failing · ${rows.filter((r) => r.ratio === null).length} unreadable\n`);
  console.log('| Theme | Text or mark | On | Ratio | Needs | |\n|---|---|---|---|---|---|');
  for (const r of rows.sort((x, y) => (x.ratio ?? 99) - (y.ratio ?? 99))) console.log(`| ${r.theme} | \`${r.fg}\` | \`${r.bg}\` | ${r.ratio ?? '—'} ${r.colors ? `(${r.colors})` : ''} | ${r.need} | ${r.ratio === null ? `not read: ${r.why}` : r.ratio >= r.need ? 'passes' : '**fails**'} |`);
}
if (ramps.length && !args.includes('--json')) {
  console.log(`\n## Ramps\n\nRead the step for its job (color.md), and check it here: the same step number differs by hue.\n\n| Theme | Ramp | Steps | Steps back | Text (4.5) on its lightest | Border or icon (3) on its lightest | Text on its darkest, up to | Border or icon on its darkest, up to |\n|---|---|---|---|---|---|---|---|`);
  for (const r of ramps) console.log(`| ${r.theme} | \`${r.ramp}\` | ${r.steps} | ${r.back.length ? `**${r.back.join(', ')}**` : '0'} | from ${r.onLightest.text} (on ${r.onLightest.bg}) | from ${r.onLightest.mark} | ${r.onDarkest.text} (on ${r.onDarkest.bg}) | ${r.onDarkest.mark} |`);
}
if (args.includes('--fail') && failing.length) process.exitCode = 1;
