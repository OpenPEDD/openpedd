// renderViews: one HTML file for every view, no network: the page, its renderer and ELK, the layout,
// inlined (ARCH-22, rendering). Positions are computed on each render, never stored.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { ViewsData } from './index.js';
import { scopeView } from './scope.js';

/** Where the page opens: a view, and the ID and depth it is scoped to. */
export interface OpenAt {
  kind?: string;
  id?: string | null;
  depth?: number;
}
export interface RenderViewsOptions {
  open?: OpenAt | null;
  sourceBase?: string;
  live?: boolean;
  locale?: string | null;
}

const require = createRequire(import.meta.url);
let parts: { page: string; app: string; names: string; uml: string; css: string; elk: string } | undefined;
const load = () =>
  (parts ??= {
    page: readFileSync(new URL('./page.html', import.meta.url), 'utf8'),
    app: readFileSync(new URL('./mount.js', import.meta.url), 'utf8')
      .replace(/^import .*$/gm, '')
      .replace(/^export function /m, 'function '),
    names: readFileSync(new URL('./names.js', import.meta.url), 'utf8').replace(/^export /gm, ''),
    uml: readFileSync(new URL('./uml.js', import.meta.url), 'utf8').replace(/^export /gm, ''),
    css: readFileSync(new URL('./views.css', import.meta.url), 'utf8'),
    elk: readFileSync(require.resolve('elkjs/lib/elk.bundled.js'), 'utf8'),
  });

/** JSON safe inside a `<script>`. */
const inline = (v: unknown): string =>
  JSON.stringify(v)
    .replace(/</g, '\\u003c')
    .replace(/[\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16)}`);
/** Script text safe inside a `<script>`: a literal `</script` would close it. */
const script = (s: string): string => s.replace(/<\/script/gi, '<\\/script');

/**
 * The page of every view.
 *
 * @param data            what `viewData` gives.
 * @param opts.open       { kind, id, depth }: the view and scope it opens on; the first with loose items by default.
 * @param opts.sourceBase what a node's `at` is joined to for its link: `../../` from `.pedd/view/`, or a URL.
 * @param opts.live       true when served by `pedd view --watch`: the page reloads when the views are rebuilt.
 * @param opts.locale     the locale the page shows the spec's names in, by their Glossary label (FR-VEW-26).
 */
export function renderViews(data: ViewsData, opts: RenderViewsOptions = {}): string {
  const { page, app, names, uml, elk, css } = load();
  const options = {
    open: opts.open ?? null,
    sourceBase: opts.sourceBase ?? '../../',
    live: !!opts.live,
    ...(opts.locale ? { locale: opts.locale } : {}),
  };
  const title = `${data.product ? `${data.product} · ` : ''}Project views`;
  return page
    .replace('__TITLE__', () => title.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;')))
    .replace('/*__CSS__*/', () => css.replace(/<\/style/gi, '<\\/style'))
    .replace('/*__ELK__*/', () => script(elk))
    .replace('/*__SCOPE__*/', () => script(scopeView.toString()))
    .replace('/*__NAMES__*/', () => script(names))
    .replace('/*__UML__*/', () => script(uml))
    .replace('/*__APP__*/', () => script(app))
    .replace('"__DATA__"', () => inline(data))
    .replace('"__OPTIONS__"', () => inline(options));
}
