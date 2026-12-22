#!/usr/bin/env node
// Checks a product's packages/brand against its Brand Guidelines (DEC-45): the logo set and logo.json
// (each version's file, viewBox and title, its contrast on every background it may sit on, a minimum
// size), the brand tokens (each brand color held by a step of a UI ramp, or saying why not), the icons
// and the manifest (sizes, an opaque touch icon, the maskable apart), the share image (1200×630),
// fonts.json (every font file listed, with its license, read from the file where it can be), and
// DESIGN.md (its colors are the tokens'). It measures; with --fail it exits 1 on any failure.
// Zero dependencies, Node 22.18+.
//
//   node brand-check.ts <packages/brand> [--ui <UI token file or folder>]... [--fonts-in <folder>]...
//                        [--max-delta 2] [--json] [--fail]
//
// Source: OpenPEDD spec Brand Guidelines v1.1 (logo.json), DEC-45 v1.0, MKT-34 v1.1.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import { auditSvg } from './svg.ts';

/** A color in sRGB, each channel from 0 to 1. */
interface Rgb {
  r: number;
  g: number;
  b: number;
}
/** A DTCG color value written as an object. */
interface ColorValue {
  hex?: string;
  colorSpace?: string;
  components?: number[];
}
/** What a color may be written as: a string (hex, rgb(), oklch()) or a DTCG object. */
type ColorInput = string | ColorValue | null | undefined;
/** A token's $extensions, as read for its UI step. */
type TokenExtensions = Record<string, { uiStep?: string } | undefined>;
/** A node of a DTCG token file. */
interface TokenNode {
  $type?: string;
  $value?: ColorInput;
  $extensions?: TokenExtensions;
  $description?: string;
  [key: string]: unknown;
}
/** A token, flattened: its dotted path, type, value, extensions and description. */
interface Token {
  path: string;
  type: string | undefined;
  value: ColorInput;
  ext: TokenExtensions;
  description: string | undefined;
}
/** A token and the file it was read from. */
interface FileToken extends Token {
  file: string;
}
/** A color written in the UI's tokens or theme. */
interface UiColor {
  name: string;
  color: Rgb;
  file: string;
}
/** An image's kind and size, read from its header. */
type ImageInfo =
  | { kind: 'png'; width: number; height: number; bitDepth: number; colorType: number; interlace: number; sizes?: undefined }
  | { kind: 'ico'; sizes: number[]; width?: undefined; height?: undefined }
  | { kind: 'jpeg'; width: number; height: number; sizes?: undefined };
/** One chunk of a PNG. */
interface PngChunk {
  type: string;
  data: Buffer;
}
/** One check's result. */
interface Check {
  name: string;
  status: 'passed' | 'failed' | 'not run';
  findings: string[];
  note?: string;
}
/** What is read of logo.json. */
interface LogoJson {
  unit?: string;
  clearSpace?: number | null;
  minimum?: { px?: number };
  misuse?: string[];
  versions?: { name?: string; file?: string; on?: ColorInput[] }[];
}
/** What is read of the web manifest. */
interface Manifest {
  icons?: { src?: string; sizes?: string; purpose?: string }[];
  theme_color?: string;
}
/** One entry of fonts.json. */
interface FontEntry {
  family?: string;
  license?: string;
  source?: string;
  selfHosted?: boolean;
  files?: string[];
}

const args = process.argv.slice(2);
const many = (name: string): string[] => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
const VALUED = new Set(['--ui', '--fonts-in', '--max-delta']);
const dirs = args.filter((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1]));
if (dirs.length !== 1) {
  console.error('usage: node brand-check.ts <packages/brand> [--ui <file or folder>]... [--fonts-in <folder>]... [--max-delta 2] [--json] [--fail]');
  process.exit(2);
}
const BRAND = resolve(dirs[0]);
if (!existsSync(BRAND)) {
  console.error(`not run: no such folder: ${dirs[0]}`);
  process.exit(2);
}
const MAX_DELTA = Number(many('max-delta')[0] ?? 2);
const rel = (p: string): string => relative(process.cwd(), p).split('\\').join('/') || '.';

// ---- Color: parse, contrast (WCAG 2), distance in OKLab ------------------------------------------
function parseColor(v: ColorInput): Rgb | null {
  if (v && typeof v === 'object') {
    if (typeof v.hex === 'string') return parseColor(v.hex);
    const c = v.components;
    if (Array.isArray(c) && v.colorSpace === 'srgb') return { r: c[0], g: c[1], b: c[2] };
    if (Array.isArray(c) && v.colorSpace === 'oklch') return oklchToRgb(c[0], c[1], c[2]);
    return null;
  }
  if (typeof v !== 'string') return null;
  const s = v.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join('');
    return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (m) return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255 };
  m = s.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/);
  if (m) return oklchToRgb(m[2] ? +m[1] / 100 : +m[1], +m[3], +m[4]);
  return null;
}
const lin = (u: number): number => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);
const gam = (u: number): number => (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055);
const clamp = (u: number): number => Math.min(1, Math.max(0, u));
function luminance({ r, g, b }: Rgb): number {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
function toOklab({ r, g, b }: Rgb): number[] {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function oklchToRgb(L: number, C: number, H: number): Rgb {
  const a = C * Math.cos((H * Math.PI) / 180),
    b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: clamp(gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    g: clamp(gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    b: clamp(gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)),
  };
}
/** ΔE in OKLab, ×100: 2 is about the smallest difference a person sees. */
function deltaE(a: Rgb, b: Rgb): number {
  const [p, q] = [toOklab(a), toOklab(b)];
  return 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// ---- Tokens (W3C DTCG) -------------------------------------------------------------------------
function tokensOf(json: TokenNode, path: string[] = [], type?: string, out: Token[] = []): Token[] {
  if (!json || typeof json !== 'object') return out;
  const t = json.$type ?? type;
  if ('$value' in json) {
    out.push({ path: path.join('.'), type: t, value: json.$value, ext: json.$extensions ?? {}, description: json.$description });
    return out;
  }
  for (const [k, v] of Object.entries(json)) if (!k.startsWith('$')) tokensOf(v as TokenNode, [...path, k], t, out);
  return out;
}
const jsonFiles = (p: string): string[] =>
  statSync(p).isDirectory()
    ? readdirSync(p)
        .filter((n) => n.endsWith('.json'))
        .map((n) => join(p, n))
    : [p];
function readTokens(p: string): FileToken[] {
  return jsonFiles(p).flatMap((f) => {
    try {
      return tokensOf(JSON.parse(readFileSync(f, 'utf8'))).map((t) => ({ ...t, file: rel(f) }));
    } catch {
      return [];
    }
  });
}
const isColor = (t: Token) =>
  t.type === 'color' ||
  (typeof t.value === 'string' && /^(#|oklch\(|rgb)/i.test(t.value)) ||
  (t.value && typeof t.value === 'object' && 'colorSpace' in t.value);
// UI colors: from DTCG files, or any hex or oklch() written in a CSS or JS theme.
function uiColors(p: string): UiColor[] {
  const files = statSync(p).isDirectory() ? walk(p, /\.(json|css|scss|ts|js|mjs)$/) : [p];
  const out: UiColor[] = [];
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    if (f.endsWith('.json')) {
      try {
        for (const t of tokensOf(JSON.parse(text)).filter(isColor)) {
          const c = parseColor(t.value);
          if (c) out.push({ name: t.path, color: c, file: rel(f) });
        }
        continue;
      } catch {
        /* not JSON tokens */
      }
    }
    for (const m of text.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8}\b|oklch\([^)]*\))/g)) {
      const c = parseColor(m[2]);
      if (c) out.push({ name: m[1], color: c, file: rel(f) });
    }
  }
  return out;
}
function walk(dir: string, re: RegExp, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const f = join(dir, n);
    if (statSync(f).isDirectory()) walk(f, re, out);
    else if (re.test(n)) out.push(f);
  }
  return out;
}

// ---- Images: PNG, ICO, JPEG headers; PNG alpha -------------------------------------------------
function imageInfo(file: string): ImageInfo | null {
  const b = readFileSync(file);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { kind: 'png', width: b.readUInt32BE(16), height: b.readUInt32BE(20), bitDepth: b[24], colorType: b[25], interlace: b[28] };
  }
  if (b.length > 6 && b.readUInt16LE(0) === 0 && b.readUInt16LE(2) === 1) {
    const sizes: number[] = [];
    for (let i = 0; i < b.readUInt16LE(4); i++) sizes.push(b[6 + i * 16] || 256);
    return { kind: 'ico', sizes };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9; ) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = b[i + 1],
        len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { kind: 'jpeg', height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
      i += 2 + len;
    }
  }
  return null;
}
/** True when every pixel is opaque; null when it cannot be read (16-bit, interlaced, palette with alpha). */
function pngOpaque(file: string): boolean | null {
  const info = imageInfo(file);
  if (info?.kind !== 'png') return null;
  if (info.colorType === 0 || info.colorType === 2) return !pngHasChunk(file, 'tRNS');
  if (info.colorType === 3) return pngHasChunk(file, 'tRNS') ? null : true;
  if (info.bitDepth !== 8 || info.interlace) return null;
  const channels = info.colorType === 6 ? 4 : 2,
    stride = info.width * channels;
  const raw = inflateSync(
    Buffer.concat(
      pngChunks(file)
        .filter((c) => c.type === 'IDAT')
        .map((c) => c.data),
    ),
  );
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < info.height; y++) {
    const filter = raw[y * (stride + 1)],
      line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? line[x - channels] : 0,
        up = prev[x],
        c = x >= channels ? prev[x - channels] : 0;
      const p = a + up - c,
        pa = Math.abs(p - a),
        pb = Math.abs(p - up),
        pc = Math.abs(p - c);
      line[x] = (line[x] + [0, a, up, (a + up) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? up : c][filter]) & 255;
    }
    for (let x = channels - 1; x < stride; x += channels) if (line[x] !== 255) return false;
    prev = line;
  }
  return true;
}
function pngChunks(file: string): PngChunk[] {
  const b = readFileSync(file),
    out: PngChunk[] = [];
  for (let i = 8; i < b.length - 8; ) {
    const len = b.readUInt32BE(i);
    out.push({ type: b.toString('ascii', i + 4, i + 8), data: b.subarray(i + 8, i + 8 + len) });
    i += 12 + len;
  }
  return out;
}
const pngHasChunk = (file: string, type: string): boolean => pngChunks(file).some((c) => c.type === type);

// ---- Fonts: the license in the OpenType name table (records 13 and 14) -------------------------
function fontLicense(file: string): { description: string | null; url: string | null } | null {
  const b = readFileSync(file);
  const tag = b.toString('ascii', 0, 4);
  const tables: { name?: Buffer } = {};
  if (tag === 'wOFF') {
    const n = b.readUInt16BE(12);
    for (let i = 0; i < n; i++) {
      const o = 44 + i * 20,
        t = b.toString('ascii', o, o + 4),
        off = b.readUInt32BE(o + 4),
        comp = b.readUInt32BE(o + 8),
        orig = b.readUInt32BE(o + 12);
      if (t === 'name') tables.name = comp < orig ? inflateSync(b.subarray(off, off + comp)) : b.subarray(off, off + orig);
    }
  } else if (tag === 'wOF2') return null;
  else if (tag === 'OTTO' || b.readUInt32BE(0) === 0x00010000 || tag === 'true') {
    const n = b.readUInt16BE(4);
    for (let i = 0; i < n; i++) {
      const o = 12 + i * 16;
      if (b.toString('ascii', o, o + 4) === 'name') {
        const off = b.readUInt32BE(o + 8),
          len = b.readUInt32BE(o + 12);
        tables.name = b.subarray(off, off + len);
      }
    }
  } else return null;
  const t = tables.name;
  if (!t) return null;
  const count = t.readUInt16BE(2),
    strings = t.readUInt16BE(4),
    found: Record<number, string> = {};
  for (let i = 0; i < count; i++) {
    const o = 6 + i * 12,
      platform = t.readUInt16BE(o),
      id = t.readUInt16BE(o + 6),
      len = t.readUInt16BE(o + 8),
      off = t.readUInt16BE(o + 10);
    if (id !== 13 && id !== 14) continue;
    const raw = t.subarray(strings + off, strings + off + len);
    const text =
      platform === 3 || platform === 0
        ? Buffer.from(raw.subarray(0, len - (len % 2)))
            .swap16()
            .toString('utf16le')
        : raw.toString('latin1');
    if (text && !found[id]) found[id] = text;
  }
  return { description: found[13] ?? null, url: found[14] ?? null };
}

// ---- The checks --------------------------------------------------------------------------------
const checks: Check[] = [];
const check = (name: string, status: Check['status'], findings: string[] = [], note?: string) =>
  checks.push({ name, status, findings, ...(note ? { note } : {}) });
const brandTokens = existsSync(join(BRAND, 'tokens')) ? readTokens(join(BRAND, 'tokens')) : [];
const brandColors = brandTokens
  .filter(isColor)
  .map((t) => ({ ...t, color: parseColor(t.value) }))
  .filter((t) => t.color) as (FileToken & { color: Rgb })[];
const resolveRef = (v: ColorInput): Rgb | null => {
  const m = typeof v === 'string' && v.match(/^\{(.+)\}$/);
  if (!m) return parseColor(v);
  return brandColors.find((t) => t.path === m[1])?.color ?? null;
};
const hex = ({ r, g, b }: Rgb): string =>
  '#' +
  [r, g, b]
    .map((u) =>
      Math.round(u * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

// 1. The logo.
const logoFile = join(BRAND, 'logo.json');
if (!existsSync(logoFile))
  check('logo', 'failed', ["logo.json is missing: the logo's versions, clear space, minimum size and backgrounds (Brand Guidelines, logo.json)"]);
else {
  const f: string[] = [],
    warns: string[] = [];
  let logo: LogoJson | null;
  try {
    logo = JSON.parse(readFileSync(logoFile, 'utf8'));
  } catch (e) {
    logo = null;
    f.push(`logo.json does not read: ${(e as Error).message}`);
  }
  if (logo) {
    if (!logo.unit || logo.clearSpace == null) f.push('logo.json: no `unit` and `clearSpace`');
    if (!logo.minimum?.px) f.push('logo.json: no `minimum.px`');
    if (!Array.isArray(logo.misuse) || !logo.misuse.length) f.push('logo.json: no `misuse`');
    for (const v of logo.versions ?? []) {
      const file = join(BRAND, v.file ?? '');
      if (!v.file || !existsSync(file)) {
        f.push(`${v.name}: ${v.file ?? 'no file'} not found`);
        continue;
      }
      const svg = readFileSync(file, 'utf8');
      for (const x of auditSvg(svg)) (x.level === 'fail' ? f : warns).push(`${v.name}: ${x.msg}`);
      const fills = [
        ...new Set([...svg.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))/g)].map((m) => m[1].toLowerCase())),
      ]
        .map((c) => ({ c, color: parseColor(c) }))
        .filter((x) => x.color);
      if (!fills.length && /currentColor/.test(svg)) {
        f.push(`${v.name}: drawn in currentColor; its contrast is the text's (not measured)`);
        continue;
      }
      if (!fills.length) fills.push({ c: '#000000 (default fill)', color: { r: 0, g: 0, b: 0 } });
      for (const on of v.on ?? []) {
        const bg = resolveRef(on);
        if (!bg) {
          f.push(`${v.name}: background ${on} does not resolve to a brand token or a color`);
          continue;
        }
        const ratios = fills.map((x) => ({ ...x, ratio: contrast(x.color!, bg) }));
        const best = Math.max(...ratios.map((x) => x.ratio));
        if (best < 3) f.push(`${v.name} on ${on}: ${best.toFixed(2)}:1 at best, under 3:1`);
        for (const x of ratios) if (x.ratio < 1.5) f.push(`${v.name} on ${on}: ${x.c} is ${x.ratio.toFixed(2)}:1, it disappears`);
      }
      if (!(v.on ?? []).length) f.push(`${v.name}: no \`on\`: the backgrounds it may sit on`);
    }
    if (!(logo.versions ?? []).length) f.push('logo.json: no versions');
  }
  check('logo', f.length ? 'failed' : 'passed', f, warns.join('; ') || undefined);
}

// 2. Brand colors in the UI ramps.
const uiPaths = many('ui');
if (!brandColors.length) check('brand colors', 'failed', ['no color in tokens/: the brand palette as DTCG tokens']);
else if (!uiPaths.length) check('brand colors in the UI', 'not run', [], 'no --ui: the UI tokens to look for each brand color in');
else {
  const ui = uiPaths.flatMap((p) => (existsSync(p) ? uiColors(p) : []));
  const f: string[] = [],
    held: string[] = [];
  for (const t of brandColors) {
    const opt = t.ext?.['org.openpedd']?.uiStep ?? t.ext?.openpedd?.uiStep;
    if (opt === 'none') {
      if (!t.description) f.push(`${t.path}: held by no UI step, and no $description says why`);
      continue;
    }
    const near = ui.map((u) => ({ ...u, d: deltaE(t.color, u.color) })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d <= MAX_DELTA) held.push(`${t.path} ${hex(t.color)} = ${near.name} (ΔE ${near.d.toFixed(1)})`);
    else
      f.push(
        `${t.path} ${hex(t.color)}: no UI step holds it${near ? `; the nearest is ${near.name}, ΔE ${near.d.toFixed(1)}` : ''}. Add it as a step, or mark it uiStep "none" with why`,
      );
  }
  check('brand colors in the UI', f.length ? 'failed' : 'passed', f, held.join('; '));
}

// 3. Icons and the manifest.
const iconsDir = join(BRAND, 'icons');
if (!existsSync(iconsDir)) check('icons', 'failed', ['icons/ is missing: icon.svg, favicon.ico, apple-touch-icon.png, the manifest and its icons']);
else {
  const f: string[] = [],
    has = (n: string): boolean => existsSync(join(iconsDir, n));
  if (!has('icon.svg')) f.push('icon.svg is missing');
  if (has('favicon.ico')) {
    const ico = imageInfo(join(iconsDir, 'favicon.ico'));
    if (!ico?.sizes?.some((s) => s >= 32)) f.push(`favicon.ico holds ${ico?.sizes?.join(', ') ?? 'nothing readable'}: at least one of 32 px`);
  } else f.push('favicon.ico is missing');
  if (has('apple-touch-icon.png')) {
    const p = join(iconsDir, 'apple-touch-icon.png'),
      i = imageInfo(p);
    if (i?.width !== 180 || i?.height !== 180) f.push(`apple-touch-icon.png is ${i?.width}×${i?.height}: 180×180`);
    const opaque = pngOpaque(p);
    if (opaque === false) f.push('apple-touch-icon.png has transparent pixels: iOS fills them with black');
  } else f.push('apple-touch-icon.png is missing');
  const manifest = ['site.webmanifest', 'manifest.webmanifest', 'manifest.json'].find(has);
  if (!manifest) f.push('no manifest (site.webmanifest)');
  else {
    let m: Manifest | undefined;
    try {
      m = JSON.parse(readFileSync(join(iconsDir, manifest), 'utf8'));
    } catch (e) {
      f.push(`${manifest} does not read: ${(e as Error).message}`);
    }
    const icons = m?.icons ?? [];
    const any = (size: string): boolean => icons.some((i) => (i.sizes ?? '').split(' ').includes(size) && (!i.purpose || i.purpose === 'any'));
    if (m && !any('192x192')) f.push(`${manifest}: no 192×192 icon`);
    if (m && !any('512x512')) f.push(`${manifest}: no 512×512 icon`);
    if (m && !icons.some((i) => i.purpose === 'maskable')) f.push(`${manifest}: no maskable icon of its own`);
    for (const i of icons) {
      if (/\bany\b/.test(i.purpose ?? '') && /\bmaskable\b/.test(i.purpose ?? ''))
        f.push(`${manifest}: ${i.src} is "any maskable": a maskable icon is a file apart`);
      const file = join(iconsDir, i.src ?? '');
      if (!i.src || !existsSync(file)) {
        f.push(`${manifest}: ${i.src} not found`);
        continue;
      }
      const info = imageInfo(file),
        [w, h] = (i.sizes ?? '').split(' ')[0].split('x').map(Number);
      if (info?.width && (info.width !== w || info.height !== h)) f.push(`${i.src} is ${info.width}×${info.height}, the manifest says ${i.sizes}`);
    }
    if (m && !m.theme_color) f.push(`${manifest}: no theme_color`);
  }
  check('icons', f.length ? 'failed' : 'passed', f, 'the maskable safe zone (a circle of 40 %) is checked by eye, at maskable.app');
}

// 4. The share image.
const ogDir = join(BRAND, 'og');
const ogImages = existsSync(ogDir) ? readdirSync(ogDir).filter((n) => /\.(png|jpe?g)$/i.test(n)) : [];
if (!ogImages.length)
  check('share image', 'not run', [], existsSync(ogDir) ? 'og/ holds no image: drawn by code, measured on the rendered page' : 'no og/');
else {
  const f: string[] = [];
  for (const n of ogImages) {
    const i = imageInfo(join(ogDir, n)),
      size = statSync(join(ogDir, n)).size;
    if (i?.width !== 1200 || i?.height !== 630) f.push(`${n} is ${i?.width}×${i?.height}: 1200×630`);
    if (size > 5 * 1024 * 1024) f.push(`${n} weighs ${(size / 1048576).toFixed(1)} MB: X takes 5 MB at most`);
  }
  check('share image', f.length ? 'failed' : 'passed', f);
}

// 5. Fonts.
const fontsFile = join(BRAND, 'fonts.json');
if (!existsSync(fontsFile))
  check('fonts', 'failed', ['fonts.json is missing: each family, its roles, license, source and whether it is self-hosted']);
else {
  const f: string[] = [],
    notes: string[] = [];
  let fonts: FontEntry[] = [];
  try {
    fonts = JSON.parse(readFileSync(fontsFile, 'utf8'));
  } catch (e) {
    f.push(`fonts.json does not read: ${(e as Error).message}`);
  }
  const listed = new Set<string>();
  for (const e of fonts) {
    if (!e.family) f.push('an entry with no family');
    if (!e.license) f.push(`${e.family}: no license`);
    if (!e.source) f.push(`${e.family}: no source`);
    if (/adobe|typekit/i.test(e.source ?? '') && e.selfHosted) f.push(`${e.family}: Adobe Fonts may not be self-hosted`);
    for (const file of e.files ?? []) {
      const p = resolve(BRAND, file);
      listed.add(p);
      if (!existsSync(p)) {
        f.push(`${e.family}: ${file} not found`);
        continue;
      }
      const lic = fontLicense(p);
      if (!lic) {
        notes.push(`${basename(file)}: license not read from the file`);
        continue;
      }
      const says = `${lic.description ?? ''} ${lic.url ?? ''}`;
      const ofl = /open font license|scripts\.sil\.org\/OFL|openfontlicense/i.test(says),
        declaredOfl = /^OFL/i.test(e.license ?? '');
      if (ofl !== declaredOfl && says.trim())
        f.push(`${e.family}: fonts.json says ${e.license}, ${basename(file)} says "${says.trim().slice(0, 80)}"`);
    }
  }
  for (const dir of many('fonts-in'))
    for (const p of existsSync(dir) ? walk(dir, /\.(woff2?|ttf|otf)$/i) : [])
      if (!listed.has(resolve(p))) f.push(`${rel(p)} is in use and not in fonts.json`);
  check('fonts', f.length ? 'failed' : 'passed', f, notes.join('; ') || undefined);
}

// 6. DESIGN.md, for the tools that read Google's format.
const designMd = join(BRAND, 'DESIGN.md');
if (!existsSync(designMd)) check('DESIGN.md', 'not run', [], 'no DESIGN.md in packages/brand');
else {
  const text = readFileSync(designMd, 'utf8'),
    front = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const block = front.match(/^colors:\n((?:[ \t]+.*\n?)*)/m)?.[1] ?? '';
  const ui = many('ui').flatMap((p) => (existsSync(p) ? uiColors(p) : []));
  const known = [...brandColors.map((t) => t.color), ...ui.map((u) => u.color)];
  const f: string[] = [];
  for (const m of block.matchAll(/^[ \t]+([\w-]+):\s*["']?([^"'\n]+)["']?/gm)) {
    const c = parseColor(m[2]);
    if (!c) continue;
    if (!known.some((k) => deltaE(c, k) <= MAX_DELTA)) f.push(`DESIGN.md colors.${m[1]} ${m[2]} is not a token's`);
  }
  check('DESIGN.md', f.length ? 'failed' : 'passed', f);
}

const failed = checks.filter((c) => c.status === 'failed');
if (args.includes('--json')) console.log(JSON.stringify({ brand: rel(BRAND), checks }, null, 2));
else {
  console.log(`# Brand check of ${rel(BRAND)}\n\n| Check | Result |\n|---|---|`);
  for (const c of checks)
    console.log(`| ${c.name} | ${c.status}${c.findings.length ? ` · ${c.findings.length}` : ''}${c.status === 'not run' ? `: ${c.note}` : ''} |`);
  for (const c of checks.filter((x) => x.findings.length || (x.note && x.status !== 'not run'))) {
    console.log(`\n## ${c.name}\n`);
    for (const x of c.findings) console.log(`- ${x}`);
    if (c.note && c.status !== 'not run') console.log(`- note: ${c.note}`);
  }
}
if (args.includes('--fail') && failed.length) process.exitCode = 1;
