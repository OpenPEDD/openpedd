#!/usr/bin/env node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
// Opens every screen of the plan in every state, role, width and theme, with Playwright. At each one it
// takes a screenshot, runs page-check.js and axe, and keeps the console errors. Per screen it also
// loads slowly (what moves when the data arrives), walks the keyboard (what Tab cannot reach, focus
// hidden or without an indicator, traps), and runs the plan's actions (hover, open, fill, submit with
// writes failing) with what each must show. With --baseline it compares every screenshot with the same
// one taken before (on the base branch): what changed, and where. It writes results.json, checklist.md
// and the screenshots. It measures; it decides nothing. Run from the project's root, which has
// `playwright` installed.
//
//   node sweep.ts <plan.json> [--only <screen>,<screen>] [--widths 375,1280] [--themes light]
//                  [--base-url <url>] [--out <dir>] [--no-shots] [--shots-only] [--baseline <dir>]
//                  [--default-only] [--settle <selector | ms>] [--storage-state <file>]
//                  [--chromium <path to a Chrome or Chromium>]
//
// It reaches each state through the development menu's URL contract (ARCH-25):
//   ?pedd-state=<state>&pedd-role=<role>&pedd-theme=<light|dark>&pedd-delay=<ms>&pedd-fail-writes=1
//   &pedd-conflict-writes=1 (every write answers that someone changed the record since it was read)
// and the page confirms it by setting <html data-pedd-state="<state>">. A state the page does not
// confirm is measured anyway and reported as not confirmed: it may be showing another state. The plan's
// "paramPrefix" (default "pedd-") changes the parameters' prefix and the attribute with them
// ("dev-": ?dev-state=…, data-dev-state). A product without the contract sets "contract": false: each
// screen is measured as it loads, and the checklist says the states were not confirmable.
// The state "default" sends no state at all: the screen as it opens.
//
// Every page is measured once it settles: no request in flight for 500 ms, then --settle (or the
// plan's "settle"): a selector that must be visible, or milliseconds to wait. The same on every side of
// a comparison. Against a base without the contract, run both sides with --default-only: each screen
// once, in its default state, no actions and no slow load.
//
// Signing in: the plan's "login" gives, per role, the steps that sign in as its test user, once, before
// the sweep: { "admin": { "route": "/sign-in", "steps": [{ "fill": ["#email", "$E2E_ADMIN_EMAIL"] }, …],
// "ready": "[data-guide=home]" } }. A text that starts with $ is read from the environment, never
// written in the plan. Or "storageState": { "<role>": "<file>" }, or --storage-state for every role.
// The sessions live in a temporary folder, removed at the end. A screen whose route differs per role
// gives "routes": { "<role>": "<route>" }.
//
// The plan may also list "modes": forced-colors, more-contrast (emulated) and text-spacing (WCAG
// 1.4.12) at the narrowest and widest width; zoom-200 (WCAG 1.4.4: half the CSS width at twice the
// pixels) at the widest. "ignore": selectors left out of page-check, axe and the keyboard walk (the
// development menu's own button). Each screenshot keeps its accessibility tree beside it (.aria.yml),
// and --baseline compares both: the pixels, and the roles and names a screen reader gets.
// Without --out or the plan's "out", it writes in a temporary folder, never in the repository.
// Measure a production build: a development server adds its own overlay and console errors.
//
// A screen of the plan:
//   { "name": "Invoices list", "route": "/invoices", "states": ["loading", "empty", "populated", "error"],
//     "roles": ["admin", "seller"], "keyboard": true,
//     "actions": [{ "name": "row menu", "state": "populated", "steps": [{ "click": "[data-guide=row-menu]" }],
//                   "expect": "[role=menu]" },
//                 { "name": "send fails", "state": "populated", "params": { "fail-writes": 1 },
//                   "steps": [{ "fill": ["#subject", "March"] }, { "click": "text=Send" }],
//                   "expect": ["[role=alert]", { "value": ["#subject", "March"] }] }] }
// Steps: click, hover, focus, blur <selector>, fill [selector, text], select [selector, value],
// press <key>, wait <ms>,
// waitFor <selector>, reload, back (the browser's Back).
// Expect: a selector that must be visible, or { "visible" | "hidden": selector }, { "text": [selector,
// text] }, { "value": [selector, text] } (a field that kept what was typed), { "focus": selector } (where
// focus is), { "url": text } (in the address, decoded: a filter kept in the URL), { "beforeunload":
// true | false } (leaving asked first, or not), or a list of them.
// After every action, focus left on <body> in the same document is reported as focus lost (RULE-40).
//
// Touch (ARCH-31): touch steps run with real touch events (CDP Input.dispatchTouchEvent) in a phone
// context (hasTouch, isMobile, the plan's "touchWidth", 390 by default): tap <selector>;
// swipe { "on": selector, "to": "left" | "right" | "up" | "down", "by": a share of the element (0.6) or px,
// "ms": how long the finger moves, 300 by default (60 is a fling) }; pull { "on", "by": px } (down from
// the top); longpress { "on", "ms": 1500 }; and drag, the same as swipe with the mouse (it must do
// nothing where only a finger drags, RULE-42). Expect { "scrolled": "page" | selector } (it scrolled
// since the action began) or { "still": "page" | selector } (it did not). An action with a touch step,
// or "touch": true, runs at touchWidth only, twice: with motion, and with prefers-reduced-motion
// emulated (gestures keep working). With "touch": true on the plan, or any touch action, every screen is
// also loaded in the phone context in each theme: overflow, targets under 44 px, and axe (RULE-46).
// Holding still (RULE-48, RULE-49, ARCH-28): every page records each region's box on every frame
// (frames.ts). The slow load fails when anything above the list, or fixed, moves, shows late, or
// shows and goes; the list may only grow down. It saves the loading and the loaded screen side by side.
// An action with "watch": true (until 1 s passes still, at most 5 s) or <ms> is judged the same from its first step, on the screen it
// lands on: tap a tab, open a detail from its list, go back, in the phone context with touch steps.
// Against the design (RULE-50): a screen with "reference": a board of the design, an HTML page with
// the same data-pedd-region names ({width}, {theme} and {screen} replaced; relative to the plan), is
// compared with the app at the plan's "fidelityWidths" (390 and 1280 by default) in each theme: regions
// missing, extra, in another order, edge to edge in one only, placed or sized apart. The two side by side.
// --content <file> writes what each screen shows, region by region, in its loaded state: the data the
// design's boards are drawn from.
// Navigation (RULE-51 to RULE-53, ARCH-29): an action with "enters": "right" | "left" | "up" | "still"
// runs with motion and reduced; the screen ([data-pedd-screen], or main's first block) must enter that
// way, and still under reduced motion. "marks": <selector> must be marked current (aria-current,
// aria-selected, data-active) no later than the address changes. The slow load runs with motion: a
// first load that moves fails. A screen's "drawers": [{ name, param, value, open: [steps], selector
// ("[role=dialog]"), fill: [steps], save: [steps], deniedRole }] are each opened from the screen and
// from their address at the plan's "drawerWidths" (390, 1280): axe on the drawer; Back closes it;
// after a save, Back does not reopen it; closing with something typed asks first ([role=alertdialog]);
// deniedRole never sees it, and its key leaves the address. The plan's "redirects": [{ from, to }]
// must answer a redirect to "to", keeping the rest of the address.
// Source: OpenPEDD design skill, design PRD v1.15, RULE-48 to RULE-50 v1.0, ARCH-28 v1.0, RULE-32 v1.0, RULE-36 to RULE-47, WCAG 2.2 (1.4.4, 1.4.12, 2.1.1, 2.1.2, 2.4.7, 2.4.11, 2.5.1, 2.5.7), MKT-22 v1.0, MKT-35 v1.0, ARCH-25 v1.5, ARCH-31 v1.1.
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Frame } from './frames.ts';
import { compare, frameAt, judge, RECORDER } from './frames.ts';

// Playwright is loaded at run time through createRequire and is not installed here: its handles stay untyped.
type Browser = any;
type BrowserContext = any;
type Page = any;
interface Dialog {
  type(): string;
  dismiss(): Promise<void>;
}
interface ConsoleMessage {
  type(): string;
  text(): string;
}
interface AxeViolation {
  id: string;
  impact?: string | null;
  nodes: unknown[];
  help: string;
}

interface Gesture {
  on: string;
  to?: string;
  by?: number;
  ms?: number;
}
export interface Step {
  click?: string;
  hover?: string;
  focus?: string;
  blur?: string;
  fill?: [string, string];
  select?: [string, string];
  press?: string;
  wait?: number;
  waitFor?: string;
  reload?: boolean;
  back?: boolean;
  tap?: string;
  swipe?: Gesture;
  drag?: Gesture;
  pull?: Gesture;
  longpress?: { on: string; ms?: number };
}
interface ExpectObject {
  visible?: string;
  hidden?: string;
  text?: [string, string];
  value?: [string, string];
  focus?: string;
  url?: string;
  beforeunload?: boolean;
  scrolled?: string;
  still?: string;
}
export type Expectation = string | ExpectObject;
type ExpectValue = string | boolean | [string, string];
export interface Params {
  delay?: number;
  [param: string]: unknown;
}
export interface Action {
  name: string;
  state?: string;
  role?: string;
  params?: Params;
  steps?: Step[];
  expect?: Expectation | Expectation[];
  watch?: boolean | number;
  touch?: boolean;
  widths?: number[];
  enters?: string;
  marks?: string;
}
export interface Drawer {
  name: string;
  param: string;
  value?: string;
  open?: Step[];
  selector?: string;
  fill?: Step[];
  save?: Step[];
  deniedRole?: string;
}
export interface Screen {
  name: string;
  route: string;
  routes?: Record<string, string>;
  states: string[];
  roles?: string[];
  keyboard?: boolean;
  actions?: Action[];
  reference?: string;
  drawers?: Drawer[];
}
export interface Plan {
  baseUrl?: string;
  widths?: number[];
  themes?: string[];
  out?: string;
  delay?: number;
  contract?: boolean;
  paramPrefix?: string;
  settle?: string | number;
  ignore?: string[];
  fidelityWidths?: number[];
  loadingAt?: number;
  drawerWidths?: number[];
  modes?: string[];
  touchWidth?: number;
  touch?: boolean;
  screens?: Screen[];
  storageState?: Record<string, string>;
  login?: Record<string, { route: string; steps?: Step[]; ready?: string }>;
  fidelity?: { px?: number; ratio?: number };
  redirects?: { from: string; to: string; role?: string }[];
}
declare global {
  interface Window {
    __peddFrames?: Frame[];
    __peddRec?: boolean;
    __peddSameDocument?: boolean;
    __peddMarks?: string;
  }
}
// What page-check.js returns; a slow load keeps only its layoutShift.
interface PageCheck {
  width: number;
  summary: {
    pageScrollsSideways: boolean;
    contrastPairsFailing: number;
    smallTargets: number;
    clippedUnreachable: number;
    unnamed: number;
    unlabelled: number;
    contrastUnverified: number;
    smallTouchTargets: number | null;
  };
  contrast: { color: string; background: string; ratio: number }[];
  layoutShift: { unverified?: string; moved?: { el: string; maxDy?: number; maxDx?: number }[] };
}
// What frames.ts judges and compares, as the sweep reads it.
interface Found {
  region: string;
  at: number;
}
interface Judged {
  unverified?: undefined;
  frames: number;
  ms: number;
  moved: Found[];
  removed: Found[];
  late: Found[];
  blank: unknown[];
  mayMove: { region: string; why: string | number }[];
  animated?: string[];
  enters?: string;
  marksFirst?: true | string;
  ok?: boolean;
  firstLoadMoves?: string[];
}
interface Unverified {
  unverified: string;
  frames: number;
  mayMove?: undefined;
  animated?: undefined;
  enters?: undefined;
  marksFirst?: undefined;
  ok?: undefined;
  firstLoadMoves?: undefined;
}
type Stability = Judged | Unverified;
type Fidelity =
  | { unverified: string; ok?: undefined }
  | {
      unverified?: undefined;
      ok?: boolean;
      missing: string[];
      extra: string[];
      order: { app: string[]; design: string[] } | null;
      differs: { region: string; why: string[] }[];
    };
// One load of the sweep, or one drawer.
export interface Run {
  screen?: string;
  kind?: string;
  state?: string;
  role?: string | null;
  width?: number;
  theme?: string;
  url?: string;
  mode?: string;
  touch?: boolean;
  motion?: string;
  action?: string;
  signIn?: string;
  status?: number | null;
  confirmed?: boolean | null;
  settled?: boolean;
  keyboard?: Awaited<ReturnType<typeof keyboardWalk>>;
  scroll0?: Record<string, [number, number] | null>;
  stepsOk?: boolean;
  stepError?: string;
  stability?: Stability;
  motionFailed?: string[];
  expectOk?: boolean;
  expectFailed?: string[];
  focusLost?: boolean;
  check?: Partial<PageCheck>;
  axe?: { id: string; impact?: string | null; nodes: number; help?: string }[];
  loadingVsLoaded?: Fidelity | null;
  shot?: string;
  reference?: string;
  fidelity?: Fidelity;
  aria?: true | string;
  error?: string;
  consoleErrors?: string[];
  beforeUnload?: number;
  drawer?: string;
  checks?: Record<string, true | string>;
  ok?: boolean;
}
interface DrawerRun extends Run {
  drawer: string;
  checks: Record<string, true | string>;
}
export interface Regression {
  shot: string;
  status: string;
  error?: string;
  ratio?: number;
  pixels?: number;
  sizeChanged?: boolean;
  before?: string;
  after?: string;
  rows?: [number, number] | null;
  png?: string | null;
  aria?: { removed: string[]; added: string[]; counts: number[] };
  diff?: string;
}
// What FOCUS_PROBE says of the focused element.
interface Focus {
  skip?: boolean;
  id: string;
  key: string;
  name: string;
  top: number;
  left: number;
  indicator: boolean;
  hidden: boolean;
  partly: boolean;
  by: string | null;
  offscreen: boolean;
}
export interface Redirect {
  from: string;
  to: string;
  status?: number;
  result?: true | string;
  location?: string;
}
// T with the keys K present.
type Has<T, K extends keyof T> = T & { [P in K]-?: NonNullable<T[P]> };

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const flag = (name: string) => args.includes(`--${name}`);
const VALUED = new Set([
  '--content',
  '--only',
  '--widths',
  '--themes',
  '--out',
  '--base-url',
  '--baseline',
  '--chromium',
  '--settle',
  '--storage-state',
]);
const planPath = args.find((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1]));
if (!planPath) {
  console.error(
    'usage: node sweep.ts <plan.json> [--only a,b] [--widths 375,1280] [--themes light] [--base-url <url>] [--out <dir>] [--no-shots] [--shots-only] [--baseline <dir>] [--default-only] [--settle <selector|ms>] [--storage-state <file>]',
  );
  process.exit(2);
}

const plan: Plan = JSON.parse(readFileSync(planPath, 'utf8'));
const list = (s: string | undefined) =>
  (s ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
const WIDTHS = list(opt('widths')).length ? list(opt('widths')).map(Number) : (plan.widths ?? [320, 375, 768, 1024, 1280, 1440]);
const THEMES = list(opt('themes')).length ? list(opt('themes')) : (plan.themes ?? ['light', 'dark']);
const BASE_URL = opt('base-url') ?? plan.baseUrl;
const slug = (s: unknown) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const OUT = resolve(opt('out') ?? plan.out ?? join(tmpdir(), 'pedd-design-sweep', slug(basename(dirname(resolve(planPath)))) || 'plan'));
const BASELINE = opt('baseline') ? resolve(opt('baseline')!) : null;
const DELAY = plan.delay ?? 1500;
const CONTRACT = plan.contract !== false;
const PREFIX = plan.paramPrefix ?? 'pedd-';
const DEFAULT_ONLY = flag('default-only');
const SETTLE = opt('settle') ?? plan.settle ?? null;
const IGNORE = plan.ignore ?? [];
const CHROMIUM = opt('chromium') ?? process.env.PEDD_CHROMIUM;
const SHOTS_ONLY = flag('shots-only');
const SHOTS = !flag('no-shots') || SHOTS_ONLY;
const CONTENT = opt('content') ? resolve(opt('content')!) : null;
const content: Record<string, object> = {};
const FIDELITY_WIDTHS = plan.fidelityWidths ?? [390, 1280];
const LOADING_AT = plan.loadingAt ?? 450;
const DRAWER_WIDTHS = plan.drawerWidths ?? [390, 1280];
const watchMs = (a: Action) => (a.watch === true ? 5000 : Number(a.watch) || 0);
// After a watched action: until 1 s passes with no region changing, at most 5 s (CLS's session window);
// "watch": <ms> waits that long instead.
async function watchUntilStill(page: Page, action: Action) {
  if (action.watch !== true) return page.waitForTimeout(watchMs(action));
  const start = Date.now();
  while (Date.now() - start < 5000) {
    await page.waitForTimeout(200);
    const quiet = await page
      .evaluate(() => {
        const fr = window.__peddFrames ?? [],
          last = fr[fr.length - 1];
        if (!last) return 0;
        const key = (f: Frame) => JSON.stringify([f.u, f.blank, f.r]);
        let i = fr.length - 1;
        while (i > 0 && key(fr[i - 1]) === key(last)) i--;
        return last.t - fr[i].t;
      })
      .catch(() => 0);
    if (quiet >= 1000) return;
  }
}
const loadedState = (screen: Screen) => (screen.states.includes('populated') ? 'populated' : screen.states.find((s) => s !== 'loading'));
// What a screen shows, region by region: its lines of text, its actions, and its list's first rows.
const CONTENT_PROBE = `(() => {
  const lines = (el) => (el.innerText || '').split('\\n').map((x) => x.trim()).filter(Boolean);
  const name = (el) => (el.getAttribute('aria-label') || el.innerText || '').trim();
  let els = [...document.querySelectorAll('[data-pedd-region]')].map((el) => [el.getAttribute('data-pedd-region'), el]);
  if (!els.length) els = [...document.querySelectorAll('header, nav, main, footer')].map((el) => [el.tagName.toLowerCase(), el]);
  const out = {};
  for (const [k, el] of els) {
    const list = k === 'list' || k.startsWith('list');
    out[out[k] ? k + '#2' : k] = { lines: lines(el).slice(0, 12), actions: [...el.querySelectorAll('button, a[href], [role=button], [role=tab]')].map(name).filter(Boolean).slice(0, 12),
      ...(list ? { rows: [...el.children].slice(0, 5).map(lines), count: el.children.length } : {}) };
  }
  return JSON.stringify({ title: document.title, regions: out });
})()`;
const boardUrl = (tpl: string, screen: Screen, width: number, theme: string) => {
  const t = tpl
    .replaceAll('{width}', width as unknown as string)
    .replaceAll('{theme}', theme)
    .replaceAll('{screen}', encodeURIComponent(slug(screen.name)));
  return /^[a-z]+:/i.test(t) ? t : new URL(t, `file://${dirname(resolve(planPath))}/`).href;
};
const framesOf = (page: Page) =>
  page.evaluate(() => {
    window.__peddRec = false;
    return window.__peddFrames ?? [];
  });
// Two screenshots side by side, labelled, in one picture.
async function sideBySide(file: string, items: [string, string][]) {
  const imgs = items
    .map(
      ([label, png]) => `<figure><figcaption>${label}</figcaption><img src="data:image/png;base64,${readFileSync(png).toString('base64')}"></figure>`,
    )
    .join('');
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.setContent(
    `<style>body{margin:0;display:flex;gap:24px;padding:16px;background:#888;font:14px system-ui;align-items:flex-start}figure{margin:0}figcaption{color:#fff;margin-bottom:6px}img{display:block;max-width:760px;outline:1px solid #000}</style>${imgs}`,
  );
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
  for (const [, png] of items) rmSync(png, { force: true });
}
// --only names screens exactly (any case): "Products" is not "Products client".
const only = list(opt('only')).map((s) => s.toLowerCase());
const screens = (plan.screens ?? [])
  .filter((s) => !only.length || only.includes(s.name.toLowerCase()))
  .map((s) => (DEFAULT_ONLY ? { ...s, states: ['default'], actions: [] } : s));
const unknownOnly = only.filter((o) => !(plan.screens ?? []).some((s) => s.name.toLowerCase() === o));
if (unknownOnly.length) console.error(`--only: no screen named ${unknownOnly.join(', ')} in the plan`);
const PAGE_CHECK = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'page-check.js'), 'utf8');
const NARROW = Math.min(...WIDTHS),
  WIDE = Math.max(...WIDTHS);
// High-contrast modes, emulated: each state again at the narrowest and widest width (WCAG 1.4.11 in
// forced colors, where borders and focus often vanish).
const MODES: Record<string, object> = {
  'forced-colors': { forcedColors: 'active' },
  'more-contrast': { contrast: 'more' },
  'text-spacing': {},
  'zoom-200': {},
};
// WCAG 1.4.12: the text spacing a person may set, injected; nothing should be cut or overlap.
const TEXT_SPACING =
  '*, *::before, *::after { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';
const PLAN_MODES = (plan.modes ?? []).filter((m) => MODES[m]);
// Touch: the phone context, its width, and which actions need it.
const TOUCH_STEPS = ['tap', 'swipe', 'pull', 'longpress'];
const isTouch = (a: Action) => a.touch === true || (a.steps ?? []).some((st) => TOUCH_STEPS.some((k) => k in st));
const TOUCH_WIDTH = plan.touchWidth ?? 390;
const TOUCH = plan.touch === true || screens.some((sc) => (sc.actions ?? []).some(isTouch));

// Playwright and axe come from the project first; a copy installed next to this script also works.
const requires = [createRequire(join(process.cwd(), 'noop.js')), createRequire(import.meta.url)];
const load = (names: string[]) => {
  for (const req of requires)
    for (const n of names) {
      try {
        return req(n);
      } catch {}
    }
  return null;
};
const pw = load(['playwright', 'playwright-core', '@playwright/test']);
const ADD = existsSync('pnpm-lock.yaml')
  ? 'pnpm add -D -w'
  : existsSync('yarn.lock')
    ? 'yarn add -D'
    : existsSync('bun.lockb') || existsSync('bun.lock')
      ? 'bun add -d'
      : 'npm i -D';
if (!pw) {
  console.error(
    `not run: Playwright is not installed in this project. Install it (${ADD} playwright @axe-core/playwright && npx playwright install chromium), then run again.`,
  );
  process.exit(3);
}
const axeModule = SHOTS_ONLY ? null : load(['@axe-core/playwright']);
const AxeBuilder = axeModule?.default ?? axeModule?.AxeBuilder ?? null;

const urlFor = (route: string, params: Record<string, unknown>) => {
  const u = new URL(route, BASE_URL);
  for (const [k, v] of Object.entries(params))
    if (v !== undefined && v !== null && !(k === 'state' && v === 'default')) u.searchParams.set(`${PREFIX}${k}`, String(v));
  return u.href;
};
const routeFor = (screen: Screen, role: string | null | undefined) => screen.routes?.[role as string] ?? screen.route;
const env = <T>(v: T) => (typeof v === 'string' && v.startsWith('$') ? process.env[v.slice(1)] : v);

let browser: Browser;
try {
  browser = await pw.chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
} catch (e) {
  console.error(
    `not run: Chromium did not start (${(e as Error).message.split('\n')[0]}). Run: npx playwright install chromium, or pass --chromium <path> to a Chrome already installed`,
  );
  process.exit(3);
}

// What the focused element is, whether it shows focus, and whether something covers it (WCAG 2.4.7, 2.4.11).
// Each element gets an id of its own (data-pedd-k): siblings that share a selector are still told apart.
const FOCUS_ID = `const peddId = (n) => { if (!n.dataset.peddK) { window.__peddK = (window.__peddK || 0) + 1; n.dataset.peddK = String(window.__peddK); } return n.dataset.peddK; };`;
const FOCUS_PROBE = `(() => {
  ${FOCUS_ID}
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return null;
  if (el.tagName === 'NEXTJS-PORTAL' || el.closest('[data-pedd-ignore]')) return { skip: true };
  const sel = (n) => { if (n.id) return '#' + CSS.escape(n.id); const p = []; for (let e = n; e && e.nodeType === 1 && p.length < 4; e = e.parentElement) {
    const g = e.getAttribute('data-guide') || e.getAttribute('data-testid'); if (g) { p.unshift(e.tagName.toLowerCase() + '[data-' + (e.hasAttribute('data-guide') ? 'guide' : 'testid') + '="' + g + '"]'); break; }
    let s = e.tagName.toLowerCase(); const c = [...e.classList].filter((x) => !/[:[\\]/]/.test(x)).slice(0, 2); if (c.length) s += '.' + c.map((x) => CSS.escape(x)).join('.'); p.unshift(s); } return p.join(' > '); };
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  const indicator = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
  const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]]
    .filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
  let covered = 0, by = null;
  for (const [x, y] of pts) { const top = document.elementFromPoint(x, y); if (top && top !== el && !el.contains(top) && !top.contains(el)) { covered++; by = sel(top); } }
  return { id: peddId(el), key: sel(el), name: (el.getAttribute('aria-label') || el.innerText || el.value || '').trim().slice(0, 40), top: Math.round(r.top + scrollY), left: Math.round(r.left),
    indicator, hidden: pts.length > 0 && covered === pts.length, partly: covered > 0 && covered < pts.length, by, offscreen: pts.length === 0 };
})()`;
// What Tab should reach: disabled by attribute, by aria-disabled or by a library's data-disabled is not.
const FOCUSABLE = `(() => { ${FOCUS_ID} return [...document.querySelectorAll('a[href], button:not([disabled]), input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"]), [contenteditable=true]')].filter((el) => el.getAttribute('tabindex') !== '-1')
  .filter((el) => !el.matches('[aria-disabled="true"], [data-disabled]:not([data-disabled="false"])') && !el.closest('[data-pedd-ignore]'))
  .filter((el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0 && !el.closest('[inert], [aria-hidden=true]'); })
  .map((el) => { const id = peddId(el); if (el.id) return { id, key: '#' + CSS.escape(el.id) }; const p = []; for (let e = el; e && e.nodeType === 1 && p.length < 4; e = e.parentElement) {
    const g = e.getAttribute('data-guide') || e.getAttribute('data-testid'); if (g) { p.unshift(e.tagName.toLowerCase() + '[data-' + (e.hasAttribute('data-guide') ? 'guide' : 'testid') + '="' + g + '"]'); break; }
    let s = e.tagName.toLowerCase(); const c = [...e.classList].filter((x) => !/[:[\\]/]/.test(x)).slice(0, 2); if (c.length) s += '.' + c.map((x) => CSS.escape(x)).join('.'); p.unshift(s); } return { id, key: p.join(' > ') }; }); })()`;

async function keyboardWalk(page: Page) {
  const reachable: { id: string; key: string }[] = await page.evaluate(FOCUSABLE);
  const seen: Focus[] = [],
    problems: { hidden: string[]; partly: string[]; noIndicator: string[]; backwards: string[]; trap: string | null; offscreen: string[] } = {
      hidden: [],
      partly: [],
      noIndicator: [],
      backwards: [],
      trap: null,
      offscreen: [],
    };
  let same = 0,
    prev: Focus | null = null;
  for (let i = 0; i < Math.min(200, reachable.length * 2 + 10); i++) {
    await page.keyboard.press('Tab');
    const f: Focus | null = await page.evaluate(FOCUS_PROBE);
    if (!f) {
      if (seen.length) break;
      continue;
    }
    if (f.skip) continue;
    if (seen.length && f.id === seen[0].id) break;
    if (prev && f.id === prev.id) {
      if (++same >= 2 && reachable.length > 1) {
        problems.trap = f.key;
        break;
      }
      continue;
    }
    same = 0;
    if (!seen.some((s) => s.id === f.id)) seen.push(f);
    if (f.hidden) problems.hidden.push(`${f.key}${f.by ? ` under ${f.by}` : ''}`);
    else if (f.partly) problems.partly.push(`${f.key}${f.by ? ` under ${f.by}` : ''}`);
    if (f.offscreen) problems.offscreen.push(f.key);
    if (!f.indicator) problems.noIndicator.push(f.key);
    if (prev && f.top < prev.top - 40) problems.backwards.push(`${prev.key} → ${f.key}`);
    prev = f;
  }
  const reached = new Set(seen.map((s) => s.id));
  return {
    focusable: reachable.length,
    reached: reachable.filter((r) => reached.has(r.id)).length,
    unreachable: reachable
      .filter((r) => !reached.has(r.id))
      .map((r) => r.key)
      .slice(0, 25),
    order: seen.map((s) => s.name || s.key).slice(0, 60),
    ...problems,
  };
}

async function runSteps(page: Page, steps: Step[] = [], run: { beforeUnload?: number } = {}) {
  // A navigation a beforeunload guard stopped does not finish; that is what the guard is for.
  const go = (p: Promise<unknown>) =>
    p.catch((e) => {
      if (!run.beforeUnload) throw e;
    });
  for (const s of steps) {
    if (s.click) await page.click(s.click, { timeout: 5000 });
    else if (s.hover) await page.hover(s.hover, { timeout: 5000 });
    else if (s.focus) await page.focus(s.focus, { timeout: 5000 });
    else if (s.fill) await page.fill(s.fill[0], env(s.fill[1]) ?? '', { timeout: 5000 });
    else if (s.press) await page.keyboard.press(s.press);
    else if (s.wait) await page.waitForTimeout(s.wait);
    else if (s.waitFor) await page.waitForSelector(s.waitFor, { timeout: 5000 });
    else if (s.select) await page.selectOption(s.select[0], env(s.select[1]) ?? '', { timeout: 5000 });
    else if (s.blur) await page.locator(s.blur).first().blur({ timeout: 5000 });
    else if (s.reload) {
      await go(page.reload({ waitUntil: 'load', timeout: 5000 }));
      await settle(page);
    } else if (s.back) {
      await go(page.goBack({ waitUntil: 'load', timeout: 5000 }));
      await settle(page);
    } else if (s.tap) await page.tap(s.tap, { timeout: 5000 });
    else if (s.swipe) await gesture(page, s.swipe, 'touch');
    else if (s.drag) await gesture(page, s.drag, 'mouse');
    else if (s.pull) await gesture(page, { to: 'down', ms: 400, ...s.pull }, 'touch');
    else if (s.longpress) await longpress(page, s.longpress);
  }
}

// A finger moving over the page, as the phone sends it: touchStart, a touchMove every frame, touchEnd.
const cdpOf = async (page: Page) => (page.__peddCdp ??= await page.context().newCDPSession(page));
async function gesture(page: Page, { on, to = 'left', by = 0.6, ms = 300 }: Gesture, pointer: string) {
  const box = await page.locator(on).first().boundingBox({ timeout: 5000 });
  if (!box) throw new Error(`${on}: not on screen`);
  const across = to === 'left' || to === 'right';
  const dist = by <= 1 ? (across ? box.width : box.height) * by : by;
  const x = box.x + box.width * (to === 'left' ? 0.85 : to === 'right' ? 0.15 : 0.5),
    y = box.y + box.height * (to === 'up' ? 0.85 : to === 'down' ? 0.15 : 0.5);
  const dx = to === 'left' ? -dist : to === 'right' ? dist : 0,
    dy = to === 'up' ? -dist : to === 'down' ? dist : 0;
  const frames = Math.max(4, Math.round(ms / 16));
  if (pointer === 'mouse') {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: frames });
    await page.mouse.up();
    return;
  }
  const cdp = await cdpOf(page),
    touch = (type: string, pts: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  await touch('touchStart', [{ x, y }]);
  for (let i = 1; i <= frames; i++) {
    await touch('touchMove', [{ x: x + (dx * i) / frames, y: y + (dy * i) / frames }]);
    await page.waitForTimeout(ms / frames);
  }
  await touch('touchEnd', []);
  await page.waitForTimeout(500); // the release completes (RULE-43)
}
async function longpress(page: Page, { on, ms = 1500 }: { on: string; ms?: number }) {
  const box = await page.locator(on).first().boundingBox({ timeout: 5000 });
  if (!box) throw new Error(`${on}: not on screen`);
  const cdp = await cdpOf(page),
    p = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
  await page.waitForTimeout(ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const scrollOf = (page: Page, sel: string) =>
  page.evaluate((q: string) => {
    const el = q === 'page' ? document.scrollingElement : document.querySelector(q);
    return el ? [el.scrollTop, el.scrollLeft] : null;
  }, sel);

// What an action must show: each expectation passes or says why not.
async function expectAll(page: Page, expect: Expectation | Expectation[], run: Run = {}) {
  const failed = [];
  for (const e of [expect].flat().filter(Boolean)) {
    const [kind, arg]: [string, ExpectValue] = typeof e === 'string' ? ['visible', e] : Object.entries(e)[0];
    const sel = Array.isArray(arg) ? arg[0] : arg,
      want = Array.isArray(arg) ? env(arg[1]) : null;
    let ok: boolean | undefined;
    if (kind === 'scrolled' || kind === 'still') {
      const now = await scrollOf(page, arg as string),
        was = run.scroll0?.[arg as string];
      if (!now || !was) {
        failed.push(`${kind} ${arg}: not found`);
        continue;
      }
      const moved = now[0] !== was[0] || now[1] !== was[1];
      if (moved !== (kind === 'scrolled')) failed.push(`${kind} ${arg}: ${moved ? 'it scrolled' : 'it did not scroll'}`);
      continue;
    }
    if (kind === 'beforeunload') {
      if (Boolean(run.beforeUnload) !== Boolean(arg)) failed.push(`beforeunload ${arg ? 'not asked' : 'asked'}`);
      continue;
    }
    if (kind === 'url') {
      ok = await page
        .waitForURL((u: URL) => decodeURIComponent(u.href).includes(String(env(arg))), { timeout: 3000 })
        .then(
          () => true,
          () => false,
        );
      if (!ok) failed.push(`url has ${arg}: ${decodeURIComponent(page.url())}`);
      continue;
    }
    if (kind === 'focus') {
      ok = await page
        .waitForFunction((q: string) => document.activeElement?.matches(q), sel, { timeout: 3000 })
        .then(
          () => true,
          () => false,
        );
      if (!ok)
        failed.push(
          `focus ${sel}: on ${await page.evaluate(() => {
            const a = document.activeElement;
            return a ? a.tagName.toLowerCase() + (a.id ? `#${a.id}` : '') : 'nothing';
          })}`,
        );
      continue;
    }
    const loc = page.locator(sel).first();
    if (kind === 'visible')
      ok = await loc.waitFor({ state: 'visible', timeout: 3000 }).then(
        () => true,
        () => false,
      );
    else if (kind === 'hidden')
      ok = await loc.waitFor({ state: 'hidden', timeout: 3000 }).then(
        () => true,
        () => false,
      );
    else if (kind === 'value')
      ok = await loc.inputValue({ timeout: 3000 }).then(
        (v: string) => v === want,
        () => false,
      );
    else if (kind === 'text')
      ok = await loc.innerText({ timeout: 3000 }).then(
        (v: string) => v.includes(want!),
        () => false,
      );
    else {
      failed.push(`unknown expectation ${kind}`);
      continue;
    }
    if (!ok) failed.push(`${kind} ${sel}${want != null ? ` = ${want}` : ''}`);
  }
  return failed;
}

// Waits until the page settles: no request in flight, then the selector or the milliseconds given.
async function settle(page: Page, timeout = 10000) {
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
  if (SETTLE == null) return CONTRACT ? true : page.waitForTimeout(500).then(() => true);
  if (/^\d+$/.test(String(SETTLE))) return page.waitForTimeout(Number(SETTLE)).then(() => true);
  return page.waitForSelector(String(SETTLE), { state: 'visible', timeout }).then(
    () => true,
    () => false,
  );
}

// One session per role, signed in once: the plan's login steps, or a saved storage state.
const SESSIONS = mkdtempSync(join(tmpdir(), 'pedd-sweep-auth-'));
const sessions = new Map<string | null, string | null>(),
  loginErrors = new Map<string | null, string>();
async function sessionFor(role: string | null) {
  if (sessions.has(role)) return sessions.get(role);
  let file = (role && plan.storageState?.[role]) ?? opt('storage-state') ?? null;
  const login = role && plan.login?.[role];
  if (!file && login) {
    const missing =
      JSON.stringify(login.steps ?? [])
        .match(/"\$(\w+)"/g)
        ?.map((v) => v.slice(2, -1))
        .filter((v) => process.env[v] == null) ?? [];
    if (missing.length) loginErrors.set(role, `not run: sign-in as ${role} needs ${missing.map((v) => `$${v}`).join(', ')} set`);
    else {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      try {
        await page.goto(new URL(login.route, BASE_URL).href, { waitUntil: 'load', timeout: 30000 });
        await runSteps(page, login.steps);
        if (login.ready) await page.waitForSelector(login.ready, { timeout: 15000 });
        else await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
        file = join(SESSIONS, `${slug(role)}.json`);
        await context.storageState({ path: file });
      } catch (e) {
        loginErrors.set(role, `sign-in as ${role} failed: ${(e as Error).message.split('\n')[0]}`);
        file = null;
      }
      await context.close();
    }
  }
  sessions.set(role, file);
  return file;
}

const results: Run[] = [];
async function measure({
  screen,
  kind,
  state,
  role,
  width,
  theme,
  params = {},
  action,
  mode,
  touch = false,
  motion = 'reduce',
}: {
  screen: Screen;
  state: string;
  role: string | null;
  width: number;
  theme: string;
  params?: Params;
  mode?: string;
  touch?: boolean;
  motion?: string;
} & ({ kind: 'action'; action: Action } | { kind: 'state' | 'keyboard' | 'shift' | 'fidelity' | 'touch'; action?: undefined })) {
  let context: BrowserContext;
  const storageState = await sessionFor(role);
  const zoom = mode === 'zoom-200';
  try {
    context = await browser.newContext({
      viewport: { width: zoom ? Math.round(width / 2) : width, height: zoom ? 450 : touch ? 844 : 900 },
      deviceScaleFactor: zoom ? 2 : 1,
      colorScheme: theme,
      reducedMotion: motion,
      ...(touch ? { hasTouch: true, isMobile: true } : {}),
      ...(storageState ? { storageState } : {}),
      ...(mode ? MODES[mode] : {}),
    });
  } catch (e) {
    results.push({
      screen: screen.name,
      kind,
      state,
      width,
      theme,
      mode,
      error: `not run: ${mode} is not supported by this Playwright (${(e as Error).message.split('\n')[0]})`,
      consoleErrors: [],
    });
    return;
  }
  await context.addInitScript(RECORDER);
  const page = await context.newPage();
  const errors: string[] = [];
  const run: Run = {};
  // Without a listener Playwright dismisses every dialog; with one, this does the same, counting beforeunload.
  page.on('dialog', (d: Dialog) => {
    if (d.type() === 'beforeunload') run.beforeUnload = (run.beforeUnload ?? 0) + 1;
    d.dismiss().catch(() => {});
  });
  page.on('console', (m: ConsoleMessage) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200));
  });
  page.on('pageerror', (e: Error) => errors.push(String(e.message).slice(0, 200)));
  const url = urlFor(routeFor(screen, role), { state, role, theme, ...params });
  Object.assign(run, {
    screen: screen.name,
    kind,
    state,
    role: role ?? null,
    width,
    theme,
    url,
    ...(mode ? { mode } : {}),
    ...(touch ? { touch: true, motion } : action?.enters ? { motion } : {}),
    ...(action ? { action: action.name } : {}),
    ...(loginErrors.has(role) ? { signIn: loginErrors.get(role) } : {}),
  });
  try {
    const res = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    run.status = res?.status() ?? null;
    const dir = join(OUT, slug(screen.name));
    const stem = (name: string) => join(dir, `${[kind, state, role, width, theme, name].filter(Boolean).map(slug).join('-')}.png`);
    if (kind === 'shift' && SHOTS) {
      mkdirSync(dir, { recursive: true });
      const since = await page.evaluate(() => performance.now());
      if (since < LOADING_AT) await page.waitForTimeout(LOADING_AT - since);
      await page.screenshot({ path: stem('loading') });
    }
    if (params.delay) await page.waitForTimeout(params.delay + 800);
    run.confirmed =
      CONTRACT && state !== 'default'
        ? await page.waitForSelector(`html[data-${PREFIX}state="${state}"]`, { timeout: params.delay ? 1000 : 5000 }).then(
            () => true,
            () => false,
          )
        : null;
    run.settled = await settle(page);
    if (mode === 'text-spacing') await page.addStyleTag({ content: TEXT_SPACING });
    if (IGNORE.length)
      await page.evaluate((sels: string[]) => {
        for (const s of sels) for (const el of document.querySelectorAll(s)) el.setAttribute('data-pedd-ignore', '');
      }, IGNORE);
    await page.waitForTimeout(150);
    if (kind === 'keyboard') run.keyboard = await keyboardWalk(page);
    if (kind === 'action') {
      await page.evaluate(() => {
        window.__peddSameDocument = true;
      });
      run.scroll0 = {};
      for (const e of [action.expect].flat().filter((x) => x && typeof x === 'object' && ('scrolled' in x || 'still' in x)) as ExpectObject[]) {
        const q = e.scrolled ?? e.still!;
        run.scroll0[q] = await scrollOf(page, q);
      }
      if (action.marks)
        await page.evaluate((sel: string) => {
          window.__peddMarks = sel;
        }, action.marks);
      const since = watchMs(action) ? await page.evaluate(() => performance.now()) : 0;
      try {
        await runSteps(page, action.steps, run);
        run.stepsOk = true;
      } catch (e) {
        run.stepsOk = false;
        run.stepError = (e as Error).message.split('\n')[0];
      }
      if (watchMs(action)) {
        await watchUntilStill(page, action);
        const same = await page.evaluate(() => Boolean(window.__peddSameDocument)).catch(() => false);
        run.stability = judge(await framesOf(page), { since: same ? since : 0 });
        const want = action.enters ? (motion === 'reduce' ? 'still' : action.enters) : null;
        if (want && run.stability.enters !== want)
          (run.motionFailed ??= []).push(`enters ${run.stability.enters}, expected ${want}${motion === 'reduce' ? ' under reduced motion' : ''}`);
        if (action.marks && run.stability.marksFirst !== true)
          (run.motionFailed ??= []).push(`${action.marks}: ${run.stability.marksFirst ?? 'not recorded'}`);
      }
      if (action.expect) {
        const failed = await expectAll(page, action.expect, run);
        run.expectOk = !failed.length;
        if (failed.length) run.expectFailed = failed;
      }
      if (run.motionFailed) {
        run.expectOk = false;
        run.expectFailed = [...(run.expectFailed ?? []), ...run.motionFailed];
      }
      await page.waitForTimeout(150);
      // Focus that fell to <body> while the page stayed: a removed row, a closed panel, a route change (RULE-40).
      if ((action.steps ?? []).some((st) => st.click || st.press || st.tap)) {
        run.focusLost = await page
          .evaluate(() => Boolean(window.__peddSameDocument) && (!document.activeElement || document.activeElement === document.body))
          .catch(() => false);
      }
    }
    if (kind !== 'keyboard' && kind !== 'fidelity' && !SHOTS_ONLY) {
      const check = JSON.parse(await page.evaluate(PAGE_CHECK));
      run.check = kind === 'shift' ? { layoutShift: check.layoutShift } : check;
      if (kind !== 'shift' && AxeBuilder) {
        let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
        if (IGNORE.length) builder = builder.exclude('[data-pedd-ignore]');
        const axe = await builder.analyze();
        run.axe = axe.violations.map((v: AxeViolation) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }));
      }
    }
    if (kind === 'shift') {
      const frames = await framesOf(page);
      run.stability = judge(frames);
      if (run.stability.animated?.length) {
        run.stability.ok = false;
        run.stability.firstLoadMoves = run.stability.animated;
      }
      const early = frameAt(frames, LOADING_AT),
        late = frames[frames.length - 1];
      run.loadingVsLoaded = early && late ? compare(late, early, { px: 1, ratio: 0 }) : null;
      if (SHOTS) {
        await page.screenshot({ path: stem('loaded') });
        run.shot = stem('side-by-side');
        await sideBySide(run.shot, [
          [`Loading, ${LOADING_AT} ms`, stem('loading')],
          ['Loaded', stem('loaded')],
        ]);
      }
    }
    if (kind === 'fidelity') {
      const app = (await framesOf(page)).at(-1) ?? null;
      const board = await context.newPage();
      run.reference = boardUrl(screen.reference!, screen, width, theme);
      try {
        await board.goto(run.reference, { waitUntil: 'load', timeout: 30000 });
        await board.waitForTimeout(300);
        run.fidelity = compare(app, (await framesOf(board)).at(-1) ?? null, plan.fidelity ?? {});
        if (SHOTS) {
          mkdirSync(dir, { recursive: true });
          await page.screenshot({ path: stem('app'), fullPage: true });
          await board.screenshot({ path: stem('design'), fullPage: true });
          run.shot = stem('against-design');
          await sideBySide(run.shot, [
            ['The app', stem('app')],
            ['The design', stem('design')],
          ]);
        }
      } catch (e) {
        run.fidelity = { unverified: `the design did not open: ${(e as Error).message.split('\n')[0]}` };
      }
      await board.close();
    }
    if (CONTENT && kind === 'state' && state === loadedState(screen) && width === WIDTHS[0] && theme === THEMES[0] && !content[screen.name]) {
      content[screen.name] = { route: routeFor(screen, role), role: role ?? null, ...JSON.parse(await page.evaluate(CONTENT_PROBE)) };
    }
    if ((kind === 'state' || kind === 'action' || kind === 'touch') && SHOTS) {
      mkdirSync(dir, { recursive: true });
      run.shot = join(
        dir,
        `${[kind === 'action' ? `action-${action.name}` : null, state, role, width, theme, mode, touch ? 'touch' : null, touch && motion === 'reduce' ? 'reduced' : null].filter(Boolean).map(slug).join('-')}.png`,
      );
      await page.screenshot({ path: run.shot, fullPage: kind !== 'action', animations: 'disabled' });
      // The accessibility tree beside the picture: roles, names and levels a screen reader gets.
      try {
        writeFileSync(run.shot.replace(/\.png$/, '.aria.yml'), await page.locator('body').ariaSnapshot({ timeout: 5000 }));
        run.aria = true;
      } catch (e) {
        run.aria = `not run: ${(e as Error).message.split('\n')[0]}`;
      }
    }
  } catch (e) {
    run.error = (e as Error).message.split('\n')[0];
  }
  run.consoleErrors = errors;
  await context.close();
  results.push(run);
  const s = run.check?.summary,
    k = run.keyboard;
  process.stdout.write(
    `${run.error ? '✗' : run.confirmed !== false ? '·' : '?'} ${screen.name} · ${kind === 'action' ? `${action.name} · ` : kind === 'keyboard' ? 'keyboard · ' : ''}${state}${role ? ` · ${role}` : ''} · ${width} · ${theme}${mode ? ` · ${mode}` : ''}${kind === 'shift' ? ' · slow load' : ''}${run.error ? ` · ${run.error}` : ''}${run.settled === false ? ' · not settled' : ''}${run.signIn ? ` · ${run.signIn}` : ''}${s ? ` · overflow ${s.pageScrollsSideways ? 'yes' : 'no'} · contrast ${s.contrastPairsFailing} · small ${s.smallTargets}` : ''}${k ? ` · reached ${k.reached} of ${k.focusable}` : ''}${kind === 'action' ? ` · ${run.stepsOk && run.expectOk !== false ? 'ok' : 'failed'}` : ''}\n`,
  );
}

// A drawer: from its screen and from its address; Back; no reopening after a save; asking before losing
// what was typed; hidden from a role without permission (RULE-52).
async function measureDrawer(screen: Screen, drawer: Drawer, width: number, role: string | null) {
  const sel = drawer.selector ?? '[role=dialog]';
  const run: DrawerRun = { screen: screen.name, kind: 'drawer', drawer: drawer.name, width, role: role ?? null, checks: {} };
  const route = routeFor(screen, role);
  const has = (u: string) => new URL(u).searchParams.get(drawer.param);
  const wantValue = (u: string) => (drawer.value == null ? has(u) != null : has(u) === String(drawer.value));
  const ctx = async (r: string | null) =>
    browser.newContext({
      viewport: { width, height: width < 600 ? 844 : 900 },
      ...(width < 600 ? { hasTouch: true, isMobile: true } : {}),
      reducedMotion: 'reduce',
      ...((await sessionFor(r)) ? { storageState: await sessionFor(r) } : {}),
    });
  const open = (page: Page) =>
    page
      .locator(sel)
      .first()
      .isVisible()
      .catch(() => false);
  const waitOpen = (page: Page, want: boolean, ms = 3000) =>
    page
      .locator(sel)
      .first()
      .waitFor({ state: want ? 'visible' : 'hidden', timeout: ms })
      .then(
        () => true,
        () => false,
      );
  const fresh = async (r: string | null | undefined = role) => {
    const c = await ctx(r);
    const p = await c.newPage();
    p.on('dialog', (d: Dialog) => d.dismiss().catch(() => {}));
    return [c, p];
  };
  const fromScreen = async (page: Page) => {
    await page.goto(urlFor(route, { state: loadedState(screen) }), { waitUntil: 'load', timeout: 30000 });
    await settle(page);
    await runSteps(page, drawer.open ?? []);
    return waitOpen(page, true);
  };
  const check = async (name: string, fn: (page: Page) => Promise<true | string>, need?: string | null) => {
    if (need) {
      run.checks[name] = `not run: ${need}`;
      return;
    }
    let c: BrowserContext | undefined, page: Page;
    try {
      [c, page] = await fresh(name === 'denied' ? drawer.deniedRole : role);
      run.checks[name] = await fn(page);
    } catch (e) {
      run.checks[name] = (e as Error).message.split('\n')[0];
    }
    await c?.close();
  };
  await check('fromScreen', async (page: Page) => {
    if (!(await fromScreen(page))) return 'did not open';
    if (!wantValue(page.url())) return `opened, but the address has no ${drawer.param}${drawer.value != null ? `=${drawer.value}` : ''}`;
    if (AxeBuilder) {
      const axe = await new AxeBuilder({ page }).include(sel).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      run.axe = axe.violations.map((v: AxeViolation) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
    }
    return true;
  });
  await check('fromAddress', async (page: Page) => {
    const u = new URL(urlFor(route, { state: loadedState(screen) }));
    u.searchParams.set(drawer.param, drawer.value ?? 'new');
    await page.goto(u.href, { waitUntil: 'load', timeout: 30000 });
    await settle(page);
    return (await waitOpen(page, true)) || 'the address did not open it';
  });
  await check('backCloses', async (page: Page) => {
    if (!(await fromScreen(page))) return 'did not open';
    const before = new URL(page.url()).pathname;
    await page.goBack({ timeout: 5000 }).catch(() => {});
    if (!(await waitOpen(page, false))) return 'Back left it open';
    if (has(page.url()) != null) return `closed, but ${drawer.param} stayed in the address`;
    return new URL(page.url()).pathname === before || `Back left the screen for ${new URL(page.url()).pathname}`;
  });
  await check(
    'asks',
    async (page: Page) => {
      if (!(await fromScreen(page))) return 'did not open';
      await runSteps(page, drawer.fill);
      await page.keyboard.press('Escape');
      const asked = await page
        .locator('[role=alertdialog]')
        .first()
        .waitFor({ state: 'visible', timeout: 2000 })
        .then(
          () => true,
          () => false,
        );
      if (asked) return true;
      return (await open(page)) ? 'Escape did nothing, and asked nothing' : 'it closed with what was typed, without asking';
    },
    drawer.fill ? null : 'the plan gives no fill steps',
  );
  await check(
    'noReopen',
    async (page: Page) => {
      if (!(await fromScreen(page))) return 'did not open';
      await runSteps(page, [...(drawer.fill ?? []), ...drawer.save!]);
      if (!(await waitOpen(page, false, 5000))) return 'saving did not close it';
      await page.goBack({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(600);
      return !(await open(page)) || 'Back after saving opened it again';
    },
    drawer.save ? null : 'the plan gives no save steps',
  );
  await check(
    'denied',
    async (page: Page) => {
      const u = new URL(urlFor(routeFor(screen, drawer.deniedRole), { state: loadedState(screen) }));
      u.searchParams.set(drawer.param, drawer.value ?? 'new');
      await page.goto(u.href, { waitUntil: 'load', timeout: 30000 });
      await settle(page);
      await page.waitForTimeout(500);
      if (await open(page)) return `${drawer.deniedRole} sees it`;
      return has(page.url()) == null || `hidden, but ${drawer.param} stayed in the address`;
    },
    drawer.deniedRole
      ? loginErrors.has(drawer.deniedRole)
        ? loginErrors.get(drawer.deniedRole)
        : null
      : 'the plan names no role without permission',
  );
  run.ok = Object.values(run.checks).every((v) => v === true || String(v).startsWith('not run')) && !(run.axe ?? []).length;
  results.push(run);
  process.stdout.write(
    `${run.ok ? '·' : '✗'} ${screen.name} · drawer ${drawer.name} · ${width} · ${Object.entries(run.checks)
      .map(([k, v]) => `${k} ${v === true ? 'ok' : v}`)
      .join(' · ')}\n`,
  );
}

for (const screen of screens) {
  const roles = screen.roles?.length ? screen.roles : [null];
  for (const state of screen.states)
    for (const role of roles)
      for (const width of WIDTHS) for (const theme of THEMES) await measure({ screen, kind: 'state', state, role, width, theme });
  for (const mode of PLAN_MODES)
    for (const state of screen.states)
      for (const width of mode === 'zoom-200' ? [WIDE] : [...new Set([NARROW, WIDE])])
        await measure({ screen, kind: 'state', state, role: roles[0], width, theme: THEMES[0], mode });
  for (const action of screen.actions ?? []) {
    if (isTouch(action)) {
      for (const motion of ['no-preference', 'reduce'])
        await measure({
          screen,
          kind: 'action',
          action,
          state: action.state ?? screen.states[0],
          role: action.role ?? roles[0],
          width: TOUCH_WIDTH,
          theme: THEMES[0],
          params: action.params ?? {},
          touch: true,
          motion,
        });
      continue;
    }
    for (const width of action.widths ?? [...new Set([NARROW, WIDE])]) {
      if (action.enters) {
        for (const motion of ['no-preference', 'reduce'])
          await measure({
            screen,
            kind: 'action',
            action,
            state: action.state ?? screen.states[0],
            role: action.role ?? roles[0],
            width,
            theme: THEMES[0],
            params: action.params ?? {},
            motion,
          });
        continue;
      }
      await measure({
        screen,
        kind: 'action',
        action,
        state: action.state ?? screen.states[0],
        role: action.role ?? roles[0],
        width,
        theme: THEMES[0],
        params: action.params ?? {},
      });
    }
  }
  if (TOUCH && !SHOTS_ONLY) {
    const first = screen.states.includes('populated') ? 'populated' : (screen.states.find((x) => x !== 'loading') ?? screen.states[0]);
    for (const theme of THEMES) await measure({ screen, kind: 'touch', state: first, role: roles[0], width: TOUCH_WIDTH, theme, touch: true });
  }
  if (SHOTS_ONLY || DEFAULT_ONLY) continue;
  const loaded = loadedState(screen);
  if (!loaded) continue;
  if (screen.reference)
    for (const width of FIDELITY_WIDTHS)
      for (const theme of THEMES) await measure({ screen, kind: 'fidelity', state: loaded, role: roles[0], width, theme });
  for (const width of WIDTHS)
    await measure({
      screen,
      kind: 'shift',
      state: loaded,
      role: roles[0],
      width,
      theme: THEMES[0],
      params: { delay: DELAY },
      motion: 'no-preference',
    });
  for (const drawer of screen.drawers ?? []) for (const width of DRAWER_WIDTHS) await measureDrawer(screen, drawer, width, roles[0]);
  if (screen.keyboard !== false)
    for (const width of [...new Set([NARROW, WIDE])])
      await measure({ screen, kind: 'keyboard', state: loaded, role: roles[0], width, theme: THEMES[0] });
}
if (DEFAULT_ONLY)
  for (const screen of screens)
    if (screen.keyboard !== false && !SHOTS_ONLY) {
      for (const width of [...new Set([NARROW, WIDE])])
        await measure({ screen, kind: 'keyboard', state: 'default', role: (screen.roles ?? [null])[0], width, theme: THEMES[0] });
    }

// Each screenshot against the same one in the baseline, compared in the browser: no other package.
const regression: Regression[] = [];
if (BASELINE) {
  const page = await browser.newPage();
  const shots = results.filter((r) => r.shot) as Has<Run, 'shot'>[];
  for (const r of shots) {
    const rel = r.shot.slice(OUT.length + 1),
      before = join(BASELINE, rel);
    if (!existsSync(before)) {
      regression.push({ shot: rel, status: 'new' });
      continue;
    }
    const out = await page
      .evaluate(
        async ([a, b]: string[]) => {
          const img = (src: string) =>
            new Promise<HTMLImageElement>((ok, ko) => {
              const i = new Image();
              i.onload = () => ok(i);
              i.onerror = ko;
              i.src = src;
            });
          const [x, y] = await Promise.all([img(a), img(b)]);
          const w = Math.max(x.width, y.width),
            h = Math.max(x.height, y.height);
          const data = (i: HTMLImageElement) => {
            const c = new OffscreenCanvas(w, h),
              g = c.getContext('2d')!;
            g.fillStyle = '#fff';
            g.fillRect(0, 0, w, h);
            g.drawImage(i, 0, 0);
            return g.getImageData(0, 0, w, h).data;
          };
          const [p, q] = [data(x), data(y)];
          const c = new OffscreenCanvas(w, h),
            g = c.getContext('2d')!,
            out = g.createImageData(w, h);
          let diff = 0,
            top = h,
            bottom = -1;
          for (let i = 0; i < p.length; i += 4) {
            const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
            const grey = (p[i] + p[i + 1] + p[i + 2]) / 3;
            if (d > 24) {
              diff++;
              out.data.set([255, 0, 0, 255], i);
              const row = Math.floor(i / 4 / w);
              top = Math.min(top, row);
              bottom = Math.max(bottom, row);
            } else out.data.set([grey, grey, grey, 60], i);
          }
          g.putImageData(out, 0, 0);
          const blob = await c.convertToBlob({ type: 'image/png' });
          const png = diff
            ? await new Promise((ok) => {
                const fr = new FileReader();
                fr.onload = () => ok(String(fr.result).split(',')[1]);
                fr.readAsDataURL(blob);
              })
            : null;
          return {
            ratio: diff / (w * h),
            pixels: diff,
            sizeChanged: x.width !== y.width || x.height !== y.height,
            before: `${x.width}×${x.height}`,
            after: `${y.width}×${y.height}`,
            rows: diff ? [top, bottom] : null,
            png,
          };
        },
        [`data:image/png;base64,${readFileSync(before).toString('base64')}`, `data:image/png;base64,${readFileSync(r.shot).toString('base64')}`],
      )
      .catch((e: Error) => ({ error: e.message.split('\n')[0] }));
    // A relabelled button moves a few hundred pixels of a full page: 20 pixels count, whatever the ratio.
    const entry = { shot: rel, status: out.error ? 'error' : out.ratio > 0.001 || out.pixels >= 20 || out.sizeChanged ? 'changed' : 'same', ...out };
    // The accessibility tree, line by line: what a screen reader lost or gained.
    const [ariaBefore, ariaNow] = [before, r.shot].map((f) => f.replace(/\.png$/, '.aria.yml'));
    if (existsSync(ariaBefore) && existsSync(ariaNow)) {
      const lines = (f: string) =>
        readFileSync(f, 'utf8')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
      const [a, b] = [lines(ariaBefore), lines(ariaNow)];
      const minus = (x: string[], y: string[]) => {
        const left = [...y];
        return x.filter((l) => {
          const i = left.indexOf(l);
          if (i >= 0) {
            left.splice(i, 1);
            return false;
          }
          return true;
        });
      };
      const removed = minus(a, b),
        added = minus(b, a);
      if (removed.length || added.length)
        entry.aria = { removed: removed.slice(0, 8), added: added.slice(0, 8), counts: [removed.length, added.length] };
    }
    if (entry.aria && entry.status === 'same') entry.status = 'changed';
    if (out.png) {
      entry.diff = r.shot.replace(/\.png$/, '.diff.png');
      writeFileSync(entry.diff, Buffer.from(out.png, 'base64'));
    }
    delete entry.png;
    regression.push(entry);
  }
  await page.close();
}
// Pages a drawer replaced: a redirect to the drawer's address, keeping the rest of the address (RULE-52).
const redirects: Redirect[] = [];
for (const rd of DEFAULT_ONLY ? [] : (plan.redirects ?? [])) {
  const c = await browser.newContext({ ...((await sessionFor(rd.role ?? null)) ? { storageState: await sessionFor(rd.role ?? null) } : {}) });
  const from = new URL(rd.from, BASE_URL);
  from.searchParams.set('pedd-kept', '1');
  const r: Redirect = { from: rd.from, to: rd.to };
  try {
    const res = await c.request.get(from.href, { maxRedirects: 0 });
    const loc = res.headers().location;
    r.status = res.status() as number;
    if (r.status < 300 || r.status > 399 || !loc) r.result = `answered ${r.status}, not a redirect`;
    else {
      const got = new URL(loc, from),
        want = new URL(rd.to, BASE_URL);
      const missing = [...want.searchParams].filter(([k, v]) => got.searchParams.get(k) !== v).map(([k, v]) => `${k}=${v}`);
      r.location = got.pathname + got.search;
      r.result =
        got.pathname !== want.pathname
          ? `went to ${got.pathname}`
          : missing.length
            ? `lacks ${missing.join(', ')}`
            : got.searchParams.get('pedd-kept') !== '1'
              ? 'dropped the rest of the address'
              : true;
    }
  } catch (e) {
    r.result = (e as Error).message.split('\n')[0];
  }
  await c.close();
  redirects.push(r);
}
await browser.close();
rmSync(SESSIONS, { recursive: true, force: true });

mkdirSync(OUT, { recursive: true });
if (CONTENT) {
  mkdirSync(dirname(CONTENT), { recursive: true });
  writeFileSync(CONTENT, JSON.stringify({ at: new Date().toISOString(), screens: content }, null, 2));
  console.log(`content: ${CONTENT}`);
}
writeFileSync(
  join(OUT, 'results.json'),
  JSON.stringify(
    {
      plan: planPath,
      at: new Date().toISOString(),
      axe: Boolean(AxeBuilder),
      baseline: BASELINE,
      settle: SETTLE,
      defaultOnly: DEFAULT_ONLY,
      redirects,
      signIn: Object.fromEntries(loginErrors),
      results,
      regression,
    },
    null,
    2,
  ),
);

// The measured columns of the closing checklist; inline states beyond the actions, and the screen reader, are by hand.
const cut = (xs: string[], n = 4) => (xs.length ? `${xs.length}: ${xs.slice(0, n).join(', ')}${xs.length > n ? ', …' : ''}` : '0');
const rows = [];
for (const screen of screens) {
  const mine = results.filter((r) => r.screen === screen.name);
  const runs = mine.filter((r) => r.kind === 'state'),
    shifts = mine.filter((r) => r.kind === 'shift');
  const walks = mine.filter((r) => r.kind === 'keyboard' && r.keyboard) as Has<Run, 'keyboard'>[],
    acts = mine.filter((r) => r.kind === 'action');
  const states = [...new Set(runs.map((r) => r.state))];
  const unconfirmed = states.filter((st) => runs.some((r) => r.state === st && r.confirmed === false));
  const failed = mine.filter((r) => r.error),
    unsettled = mine.filter((r) => r.settled === false);
  const ok = runs.filter((r) => r.check?.summary) as (Run & { check: PageCheck })[];
  const at = (pred: (r: Run & { check: PageCheck }) => boolean) => [
    ...new Set(ok.filter(pred).map((r) => `${r.state}@${r.width}${r.theme === 'dark' ? ' dark' : ''}${r.mode ? ` ${r.mode}` : ''}`)),
  ];
  const measured = (v: string) => (SHOTS_ONLY ? 'not run: --shots-only' : v);
  const contrast = new Set(ok.flatMap((r) => r.check.contrast.map((c) => `${c.color} on ${c.background} ${c.ratio}:1`)));
  const unverified = ok.reduce((n, r) => n + r.check.summary.contrastUnverified, 0);
  const axe = AxeBuilder ? cut([...new Set(ok.flatMap((r) => (r.axe ?? []).map((v) => v.id)))]) : 'not run: @axe-core/playwright not installed';
  const moved = shifts.filter((r) => r.check?.layoutShift?.moved?.length) as (Run & {
    check: { layoutShift: Has<PageCheck['layoutShift'], 'moved'> };
  })[];
  const kb = walks.length
    ? walks
        .map(
          (w) =>
            `${w.width}: ${w.keyboard.reached} of ${w.keyboard.focusable}${w.keyboard.unreachable.length ? ` · unreachable ${w.keyboard.unreachable.length}` : ''}${w.keyboard.hidden.length ? ` · hidden ${w.keyboard.hidden.length}` : ''}${w.keyboard.noIndicator.length ? ` · no indicator ${w.keyboard.noIndicator.length}` : ''}${w.keyboard.trap ? ' · trap' : ''}${w.keyboard.backwards.length ? ` · jumps back ${w.keyboard.backwards.length}` : ''}`,
        )
        .join(' / ')
    : screen.keyboard === false
      ? 'off in plan'
      : measured('not run');
  const actions = acts.length
    ? `${acts.filter((a) => a.stepsOk && a.expectOk !== false).length} of ${acts.length}${acts.some((a) => !(a.stepsOk && a.expectOk !== false)) ? `: failed ${[...new Set(acts.filter((a) => !(a.stepsOk && a.expectOk !== false)).map((a) => `${a.action}@${a.width}${a.touch ? ' touch' : ''}${a.motion === 'reduce' && (a.touch || a.motion) ? ' reduced' : ''}`))].join(', ')}` : ''}${acts.some((a) => a.focusLost) ? ` · focus lost: ${[...new Set(acts.filter((a) => a.focusLost).map((a) => `${a.action}@${a.width}${a.touch ? ' touch' : ''}${a.motion === 'reduce' && (a.touch || a.motion) ? ' reduced' : ''}`))].join(', ')}` : ''}`
    : '—';
  const touches = mine.filter((r) => r.kind === 'touch' && r.check?.summary) as (Run & { check: PageCheck })[];
  const touchCell = !TOUCH
    ? '—'
    : SHOTS_ONLY
      ? 'not run: --shots-only'
      : touches.length
        ? touches
            .map(
              (r) =>
                `${r.theme}: sideways ${r.check.summary.pageScrollsSideways ? 'yes' : 'no'} · under 44 px ${r.check.summary.smallTouchTargets ?? 'not measured'} · axe ${AxeBuilder ? (r.axe ?? []).length : 'not run'}`,
            )
            .join('; ')
        : 'not run: no load succeeded';
  // Holding still: each slow load and each watched action, what moved, showed late, showed and went, or blanked.
  const findings = (st: Judged) => [
    ...st.moved.map((m) => `${m.region} moved`),
    ...st.late.map((m) => `${m.region} late ${m.at} ms`),
    ...st.removed.map((m) => `${m.region} shown then gone`),
    ...(st.blank.length ? ['blank frame'] : []),
    ...(st.firstLoadMoves ? [`first load moves ${st.firstLoadMoves.join(', ')}`] : []),
  ];
  const held = [
    ...shifts.map((r) => [`load@${r.width}`, r.stability]),
    ...acts
      .filter((r) => r.stability)
      .map((r) => [`${r.action}@${r.width}${r.touch ? (r.motion === 'reduce' ? ' touch reduced' : ' touch') : ''}`, r.stability]),
  ].filter(([, st]) => st) as [string, Stability][];
  const bad = held.filter(([, st]) => st.unverified || !st.ok);
  const mayMove = [...new Set(held.flatMap(([, st]) => (st.mayMove ?? []).map((m) => `${m.region} (${m.why})`)))];
  const stillCell =
    SHOTS_ONLY || DEFAULT_ONLY
      ? 'not run'
      : !held.length
        ? 'not run: no slow load'
        : `${held.length - bad.length} of ${held.length}${
            bad.length
              ? `: ${bad
                  .slice(0, 4)
                  .map(([w, st]) => `${w} ${st.unverified ?? findings(st).slice(0, 3).join(', ')}`)
                  .join('; ')}`
              : ''
          }${mayMove.length ? ` · may move: ${mayMove.join(', ')}` : ''}`;
  const fid = mine.filter((r) => r.kind === 'fidelity');
  const fidCell = !screen.reference
    ? '—'
    : !fid.length
      ? 'not run'
      : fid
          .map(
            (r) =>
              `${r.width}${r.theme === 'dark' ? ' dark' : ''}: ${!r.fidelity ? (r.error ?? 'not run') : (r.fidelity.unverified ?? (r.fidelity.ok ? 'same' : [r.fidelity.missing.length ? `missing ${r.fidelity.missing.join(', ')}` : '', r.fidelity.extra.length ? `extra ${r.fidelity.extra.join(', ')}` : '', r.fidelity.order ? 'another order' : '', ...r.fidelity.differs.map((d) => `${d.region}: ${d.why.join(', ')}`)].filter(Boolean).join(' · ')))}`,
          )
          .join('; ');
  const drawersRun = mine.filter((r) => r.kind === 'drawer') as DrawerRun[];
  const drawerCell = !(screen.drawers ?? []).length
    ? '—'
    : !drawersRun.length
      ? 'not run'
      : [...new Set(drawersRun.map((r) => r.drawer))]
          .map((n) => {
            const rs = drawersRun.filter((r) => r.drawer === n);
            const bad = rs.flatMap((r) => [
              ...Object.entries(r.checks)
                .filter(([, v]) => v !== true && !String(v).startsWith('not run'))
                .map(([k, v]) => `${k}@${r.width} ${v}`),
              ...((r.axe ?? []).length ? [`axe@${r.width} ${r.axe!.map((v) => v.id).join(', ')}`] : []),
            ]);
            const notRun = [
              ...new Set(
                rs.flatMap((r) =>
                  Object.entries(r.checks)
                    .filter(([, v]) => String(v).startsWith('not run'))
                    .map(([k]) => k),
                ),
              ),
            ];
            return `${n}: ${bad.length ? bad.join('; ') : 'ok'}${notRun.length ? ` · not run: ${notRun.join(', ')}` : ''}`;
          })
          .join(' · ');
  const confirmedCell = DEFAULT_ONLY
    ? 'default state only (--default-only)'
    : CONTRACT
      ? `${states.length - unconfirmed.length} of ${states.length}${unconfirmed.length ? ` · not confirmed: ${unconfirmed.join(', ')}` : ''}`
      : `not confirmable: no contract in the plan (${states.length} measured as loaded)`;
  rows.push(
    `| ${screen.name} | ${confirmedCell}${failed.length ? ` · ${failed.length} loads failed` : ''}${unsettled.length ? ` · ${unsettled.length} loads never showed ${SETTLE}` : ''} | ${measured(cut(at((r) => r.check.summary.pageScrollsSideways)))} | ${measured(cut(at((r) => r.check.summary.clippedUnreachable > 0)))} | ${measured(cut(at((r) => r.check.summary.smallTargets > 0)))} | ${measured(cut(at((r) => r.check.summary.unnamed + r.check.summary.unlabelled > 0)))} | ${measured(`${contrast.size}${unverified ? ` · ${unverified} unverified` : ''}`)} | ${SHOTS_ONLY ? 'not run: --shots-only' : axe} | ${
      shifts.length
        ? moved.length
          ? `moves at ${moved.map((r) => r.width).join(', ')}: ${moved[0].check.layoutShift.moved
              .slice(0, 2)
              .map((m) => `${m.el} ${m.maxDy ? `${m.maxDy}px down` : m.maxDx ? `${m.maxDx}px across` : 'resized'}`)
              .join(', ')}`
          : '0 moved'
        : measured('not run')
    } | ${kb} | ${actions} | ${touchCell} | ${stillCell} | ${fidCell} | ${drawerCell} | ${new Set(mine.flatMap((r) => r.consoleErrors)).size} |`,
  );
}
const changed = regression.filter((r) => r.status === 'changed') as Has<Regression, 'ratio'>[];
const ariaChanged = regression.filter((r) => r.aria) as Has<Regression, 'aria'>[];
const md =
  `# Design sweep\n\n${new Date().toISOString().slice(0, 16)}${loginErrors.size ? ` · **${[...loginErrors.values()].join('; ')}**` : ''} · ${screens.length} screens · widths ${WIDTHS.join(', ')} · themes ${THEMES.join(', ')}${PLAN_MODES.length ? ` · modes ${PLAN_MODES.join(', ')}` : ''} · ${results.length} loads · screenshots ${SHOTS ? `in ${OUT}` : 'off'}\n\n` +
  '| Screen | States confirmed | Page scrolls sideways | Clipped, unreachable | Targets < 24 px | Unnamed or unlabelled | Contrast pairs failing | axe rules failing | Layout shift on slow load | Keyboard (width: reached of focusable) | Actions | Touch at ' +
  TOUCH_WIDTH +
  ' | Holds still (slow load, watched actions) | Against the design | Drawers | Console errors |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n' +
  rows.join('\n') +
  '\n\nEach cell counts the state@width where it happened; the details are in results.json.\n' +
  (redirects.length
    ? `\n## Pages that redirect to a drawer\n\n${redirects.map((r) => `- \`${r.from}\` → ${r.result === true ? `\`${r.location}\`` : `**${r.result}**`}`).join('\n')}\n`
    : '') +
  (BASELINE
    ? `\n## Against the baseline\n\n${regression.length} screenshots · ${changed.length} changed · ${regression.filter((r) => r.status === 'new').length} new · ${regression.filter((r) => r.status === 'same').length} the same\n\n${
        changed.length
          ? '| Screenshot | Pixels changed | Rows | Size | Diff |\n|---|---|---|---|---|\n' +
            changed
              .sort((a, b) => b.ratio - a.ratio)
              .map(
                (r) =>
                  `| ${r.shot} | ${(r.ratio * 100).toFixed(2)} % | ${r.rows ? r.rows.join('–') : '—'} | ${r.sizeChanged ? `${r.before} → ${r.after}` : 'same'} | ${r.diff ? r.diff.slice(OUT.length + 1) : '—'} |`,
              )
              .join('\n') +
            '\n'
          : ''
      }\nScreenshots compare only when both were taken on the same OS and browser.\n${
        ariaChanged.length
          ? `\n## The accessibility tree against the baseline\n\n${ariaChanged.length} screens changed what a screen reader gets.\n\n| Screenshot | Lines gone · new | Gone | New |\n|---|---|---|---|\n${ariaChanged
              .map(
                (r) =>
                  `| ${r.shot} | ${r.aria.counts.join(' · ')} | ${
                    r.aria.removed
                      .slice(0, 3)
                      .map((l) => `\`${l.replace(/[|`]/g, ' ')}\``)
                      .join('<br>') || '—'
                  } | ${
                    r.aria.added
                      .slice(0, 3)
                      .map((l) => `\`${l.replace(/[|`]/g, ' ')}\``)
                      .join('<br>') || '—'
                  } |`,
              )
              .join('\n')}\n`
          : ''
      }`
    : '');
writeFileSync(join(OUT, 'checklist.md'), md);
console.log(`\n${md}`);
