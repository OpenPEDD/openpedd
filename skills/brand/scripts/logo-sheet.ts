#!/usr/bin/env node
// Writes one HTML page that tests logo concepts side by side, to be looked at (the brand, step 3):
// each concept's audit; a size ladder from 16 to 256 px; 16 and 32 px drawn into real pixels; one color
// black, reversed white, greyscale; on each background given or allowed in logo.json; squinted, mirrored,
// rotated; in a browser tab, an app tile, a round avatar and a header; and beside the competitors' marks
// at the same height. Adapted from logo-design's preview_sheet (MKT-34). Zero dependencies, Node 22.18+.
//
//   node logo-sheet.ts <concept.svg>... [--names "A,B,C"] [--notes "idea A|idea B|idea C"]
//                       [--on <color>]... [--brand <packages/brand>] [--refs <svg or folder>]...
//                       [--trace <image>]... [--grey] [-o sheet.html]
//
// --grey shows every concept in greyscale, as concepts are first shown. --trace puts each concept over
// the image it was redrawn from (one per concept, in order), at half opacity and side by side.
// Open the page in a browser and
// look; a screenshot of it is the evidence. Source: OpenPEDD spec The brand v1.2 (step 3), Brand
// Guidelines v1.1 (Logo), MKT-34 v1.1.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { auditSvg, paints } from './svg.ts';

/** A node of a DTCG token file. */
interface TokenNode {
  $value?: unknown;
  [key: string]: unknown;
}
/** What is read of logo.json: the backgrounds each version may sit on. */
interface LogoJson {
  versions?: { on?: string[] }[];
}

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const many = (name: string): string[] => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const VALUED = new Set(['--names', '--notes', '--on', '--brand', '--refs', '--trace', '-o']);
const files = args.filter((a, i) => !a.startsWith('-') && !VALUED.has(args[i - 1]));
if (!files.length) {
  console.error(
    'usage: node logo-sheet.ts <concept.svg>... [--names "A,B"] [--notes "a|b"] [--on <color>]... [--brand <packages/brand>] [--refs <svg or folder>]... [--grey] [-o sheet.html]',
  );
  process.exit(2);
}
const missing = files.filter((f) => !existsSync(f));
if (missing.length) {
  console.error(`not run: no such file: ${missing.join(', ')}`);
  process.exit(2);
}

const esc = (s: unknown): string =>
  String(s).replace(/[&<>"]/g, (c) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }) as Record<string, string>)[c]);
const uri = (svg: string): string => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const names = (opt('--names') ?? '').split(',').map((s) => s.trim());
const notes = (opt('--notes') ?? '').split('|').map((s) => s.trim());
const grey = args.includes('--grey');
const MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
};
const traces = many('--trace').map((f) =>
  existsSync(f) ? `data:${MIME[f.split('.').pop()!.toLowerCase()] ?? 'image/png'};base64,${readFileSync(f).toString('base64')}` : null,
);

// Backgrounds: white and near-black always; those given; those logo.json allows, resolved from the tokens.
const backgrounds = new Map([
  ['#ffffff', 'white'],
  ['#111111', 'near-black'],
]);
for (const c of many('--on')) backgrounds.set(c, c);
const BRAND = opt('--brand');
if (BRAND) {
  const tokens: Record<string, string> = {};
  const take = (o: TokenNode, path: string[] = []): void => {
    if (!o || typeof o !== 'object') return;
    if (typeof o.$value === 'string') tokens[path.join('.')] = o.$value;
    else for (const [k, v] of Object.entries(o)) if (!k.startsWith('$')) take(v as TokenNode, [...path, k]);
  };
  const dir = join(BRAND, 'tokens');
  if (existsSync(dir))
    for (const n of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
      try {
        take(JSON.parse(readFileSync(join(dir, n), 'utf8')));
      } catch {
        /* not JSON */
      }
    }
  let logo: LogoJson | null = null;
  try {
    logo = JSON.parse(readFileSync(join(BRAND, 'logo.json'), 'utf8'));
  } catch {
    /* no logo.json yet */
  }
  for (const v of logo?.versions ?? [])
    for (const on of v.on ?? []) {
      const ref = on.match(/^\{(.+)\}$/)?.[1];
      const value = ref ? tokens[ref] : on;
      if (value) backgrounds.set(value, ref ?? on);
    }
}

// The competitors' marks, for the shelf test: study only, never traced.
const refs = many('--refs').flatMap((p) =>
  existsSync(p)
    ? statSync(p).isDirectory()
      ? readdirSync(p)
          .filter((n) => n.endsWith('.svg'))
          .map((n) => join(p, n))
      : [p]
    : [],
);

const concepts = files.map((f, i) => {
  const svg = readFileSync(f, 'utf8');
  return {
    file: f,
    name: names[i] || basename(f, '.svg'),
    note: notes[i] || '',
    svg,
    src: uri(svg),
    audit: auditSvg(svg),
    colors: paints(svg),
    trace: traces[i] ?? null,
  };
});

const img = (src: string, h: number, style = ''): string => `<img src="${src}" style="height:${h}px;${style}" alt="">`;
const cell = (label: string, inner: string, bg = '#fff', fg = '#555'): string =>
  `<figure style="background:${bg};color:${fg}"><div class="art">${inner}</div><figcaption>${esc(label)}</figcaption></figure>`;

function section(c: (typeof concepts)[number]): string {
  const a = c.audit.length
    ? `<ul class="audit">${c.audit.map((x) => `<li class="${x.level}">${x.level}: ${esc(x.msg)}</li>`).join('')}</ul>`
    : '<p class="ok">audit: nothing to fix</p>';
  const ladder = [16, 24, 32, 48, 64, 128, 256].map((h) => cell(`${h} px`, img(c.src, h))).join('');
  const pixels = [16, 32]
    .map((h) =>
      cell(
        `${h} px, real pixels ×6`,
        `<canvas data-src="${c.src}" data-size="${h}" width="${h}" height="${h}" style="width:${h * 6}px;height:${h * 6}px"></canvas>`,
      ),
    )
    .join('');
  const values = [
    cell('one color, black', img(c.src, 96, 'filter:brightness(0)')),
    cell('reversed, white', img(c.src, 96, 'filter:brightness(0) invert(1)'), '#111', '#bbb'),
    cell('greyscale', img(c.src, 96, 'filter:grayscale(1)')),
    ...[...backgrounds].map(([bg, label]) => cell(`on ${label}`, img(c.src, 96), bg, '#888')),
  ].join('');
  const form = [
    cell('squint', img(c.src, 128, 'filter:blur(4px)')),
    cell('mirrored', img(c.src, 96, 'transform:scaleX(-1)')),
    cell('rotated 180°', img(c.src, 96, 'transform:rotate(180deg)')),
  ].join('');
  const contexts = [
    cell('browser tab', `<div class="tab">${img(c.src, 16)}<span>${esc(c.name)}</span></div>`, '#e8e8ec'),
    cell('app tile', `<div class="tile">${img(c.src, 72)}</div>`),
    cell('round avatar', `<div class="avatar">${img(c.src, 64)}</div>`),
    cell('header', `<div class="header">${img(c.src, 28)}<span>Home · Orders · Settings</span></div>`),
  ].join('');
  const shelf = refs.length
    ? `<h3>Beside the competitors, same height${grey ? ', greyscale' : ''}</h3><div class="shelf">${[c.src, ...refs.map((r) => uri(readFileSync(r, 'utf8')))].map((s, i) => `<div class="${i ? '' : 'mine'}">${img(s, 48)}</div>`).join('')}</div>`
    : '';
  const trace = c.trace
    ? `<h3>Over the image it was redrawn from</h3><div class="row">${cell('the image', img(c.trace, 200))}${cell('the SVG', img(c.src, 200))}${cell('the SVG over it, half opacity', `<div class="over">${img(c.trace, 200)}${img(c.src, 200, 'position:absolute;left:0;top:0;opacity:.5')}</div>`)}</div>`
    : '';
  return `<section><h2>${esc(c.name)}</h2>${c.note ? `<p class="idea">${esc(c.note)}</p>` : ''}<p class="meta">${esc(c.file)} · ${c.colors.length} color${c.colors.length === 1 ? '' : 's'}${c.colors.length ? `: ${c.colors.map(esc).join(', ')}` : ''}</p>${a}
${trace}<h3>Sizes</h3><div class="row">${ladder}</div><div class="row">${pixels}</div>
<h3>Color and value</h3><div class="row">${values}</div>
<h3>Form</h3><div class="row">${form}</div>
<h3>In use</h3><div class="row">${contexts}</div>${shelf}</section>`;
}

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Logo sheet</title><style>
body{font:14px/1.4 system-ui,sans-serif;margin:24px;color:#222;background:#fafafa}${grey ? 'section img,section canvas{filter:grayscale(1)}' : ''}
section{background:#fff;border:1px solid #ddd;border-radius:8px;padding:16px 20px;margin-bottom:24px}
h2{margin:0 0 4px}h3{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#666;margin:18px 0 8px}
.idea{font-size:16px;margin:0 0 4px}.meta{color:#777;margin:0 0 8px}.ok{color:#176b2c}
.audit{margin:0;padding-left:18px}.audit .fail{color:#a4161a}.audit .warn{color:#8a5a00}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
figure{margin:0;border:1px solid #e3e3e3;border-radius:6px;padding:10px;min-width:72px;text-align:center}
.art{display:flex;align-items:center;justify-content:center;min-height:40px}figcaption{font-size:11px;margin-top:6px;display:inline-block;background:#fffe;color:#444;border-radius:3px;padding:1px 5px}
canvas{image-rendering:pixelated;border:1px dashed #ccc}
.tab{display:flex;gap:6px;align-items:center;background:#fff;border-radius:8px 8px 0 0;padding:6px 10px;font-size:12px}
.tile{width:112px;height:112px;border-radius:24px;background:#f1f1f3;display:flex;align-items:center;justify-content:center}
.avatar{width:96px;height:96px;border-radius:50%;background:#f1f1f3;display:flex;align-items:center;justify-content:center;overflow:hidden}
.header{display:flex;gap:16px;align-items:center;border-bottom:1px solid #ddd;padding:8px 12px;width:360px;font-size:13px;color:#555}
.over{position:relative;display:inline-block}.shelf{display:flex;gap:28px;align-items:center;padding:16px;border:1px solid #eee;border-radius:6px}.shelf .mine{outline:2px solid #4b6bfb;outline-offset:8px}
</style></head><body><h1>Logo sheet</h1><p>Look at each row: the idea survives 16 px, one color and reversed; nothing reads as another letter or shape when squinted, mirrored or rotated; it stands apart on the shelf. The audit is measured; the rest is judged by eye, and said so.</p>
${concepts.map(section).join('\n')}
<script>for (const c of document.querySelectorAll('canvas[data-src]')) { const i = new Image(); i.onload = () => { const n = +c.dataset.size, r = i.naturalWidth / i.naturalHeight || 1, w = r >= 1 ? n : n * r, h = r >= 1 ? n / r : n; c.getContext('2d').drawImage(i, (n - w) / 2, (n - h) / 2, w, h); }; i.src = c.dataset.src; }</script>
</body></html>`;

const out = resolve(opt('-o') ?? 'logo-sheet.html');
writeFileSync(out, html);
const fails = concepts.flatMap((c) => c.audit.filter((x) => x.level === 'fail').map((x) => `${c.name}: ${x.msg}`));
console.log(`Logo sheet: ${out}\n${concepts.length} concept(s), ${backgrounds.size} backgrounds, ${refs.length} competitor mark(s).`);
for (const f of fails) console.log(`- fail: ${f}`);
console.log('Open it and look; the audit is measured, the rest is judged by eye.');
