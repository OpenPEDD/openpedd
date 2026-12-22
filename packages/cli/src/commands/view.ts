// `pedd view`: every view of the spec, written to .pedd/view/, served with --watch, or printed as Mermaid.
import { resolve } from 'node:path';
import { appendEvent, person } from '../steps.js';
import type { OpenAt } from '../view.js';
import { buildViews, firstView, mermaidOf, openInBrowser, viewLocale, viewTarget, watchViews, writeViews } from '../view.js';
import type { Command, Io } from './command.js';
import { green, options, red, yellow } from './command.js';

async function view(args: string[], { cwd, out, err }: Io): Promise<number> {
  const { opts, rest } = options(args, ['depth', 'format', 'locale', 'port', 'root'], ['watch', 'no-open']);
  const root = resolve(cwd, opts.root || '.');
  const target = viewTarget(rest, opts);
  const locale = viewLocale(root, opts.locale);
  if (opts.format === 'mermaid') {
    out(mermaidOf(buildViews(root), target, locale).trimEnd());
    return 0;
  }
  const summary = (data: ReturnType<typeof buildViews>) => {
    const n = data.loose.length;
    out(
      `${green('✓')} ${Object.values(data.views).filter((v) => !v.empty).length} of ${Object.keys(data.views).length} views, ${n ? yellow(`${n} loose`) : 'nothing loose'}`,
    );
  };
  if (opts.watch) {
    const w = await watchViews(root, {
      open: (target.kind ? target : null) as OpenAt,
      port: Number(opts.port) || 0,
      locale,
      onBuild: (data, e) => (e ? err(red(`✗ ${e.message}`)) : summary(data!)),
    });
    out(`Serving the views on ${w.url} · rebuilt on each save of the spec · ctrl-c to stop`);
    if (!opts['no-open']) openInBrowser(w.url);
    await new Promise<void>((done) =>
      process.once('SIGINT', () => {
        w.close();
        done();
      }),
    );
    return 0;
  }
  const data = buildViews(root);
  const open = target.kind ? target : { kind: firstView(data) };
  const page = writeViews(root, data, open as OpenAt, { locale });
  // ARCH-27: which view a person opens, never what it shows; the pieces report counts them.
  appendEvent(root, {
    at: new Date().toISOString(),
    kind: 'view',
    view: open.kind as string,
    target: target.id ?? null,
    actor: person(root),
    source: 'cli',
  });
  summary(data);
  out(`  ${page}${target.kind ? ` · opens on ${target.kind}${target.id ? ` ${target.id}` : ''}` : ` · opens on ${open.kind}`}`);
  if (!opts['no-open'] && !process.env.CI) openInBrowser(page);
  return 0;
}

export const viewCommand: Command = {
  name: 'view',
  usage: `  pedd view [<kind> [<id>]] [--depth <n>] [--format mermaid] [--locale <code>] [--watch] [--no-open] [--root <dir>]
      Every view of the spec as a map, in .pedd/view/: stages, entities, states, activity, sequence,
      security, context, prd, glossary. <kind> <id> opens one view on that ID; --format mermaid
      prints it instead; --watch rebuilds it on each save. Names show by their Glossary label in --locale,
      the prose's language by default.`,
  run: view,
};
