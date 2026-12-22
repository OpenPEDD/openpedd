// The human clock in a project (workspace, the human clock): the hook in .pedd/hooks/, its entry in
// .claude/settings.json beside the hooks already there, and the union merge for the events. Writes
// only what is missing; backs up a file before changing it (writing safely); --dry-run writes nothing.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backup, stampOf } from './lib/backup.js';
import { PeddError } from './lib/errors.js';

export const HOOK = '.pedd/hooks/human.mjs';
export const HOOK_COMMAND = `node "$CLAUDE_PROJECT_DIR/${HOOK}"`;
export const UNION = '.pedd/trace/events.jsonl merge=union';
const SOURCE = join(dirname(fileURLToPath(import.meta.url)), '..', 'hooks', 'human.mjs');

export class ClockError extends PeddError {}

/** A file of the clock, and what was (or would be) done to it. */
export interface ClockItem {
  path: string;
  what: string;
  backup?: string | null;
}

interface HookEntry {
  type?: string;
  command?: unknown;
}
interface HookGroup {
  hooks?: HookEntry[];
}
/** `.claude/settings.json`, as far as the clock reads it. */
export interface Settings {
  hooks?: { UserPromptSubmit?: HookGroup[]; [event: string]: unknown };
  [key: string]: unknown;
}

/** The settings with the hook added, or null when it is there already. */
export function withHook(settings: Settings | null | undefined): Settings | null {
  const s: Settings = structuredClone(settings || {});
  s.hooks ??= {};
  const groups = (s.hooks.UserPromptSubmit ??= []);
  if (!Array.isArray(groups)) throw new ClockError('.claude/settings.json: hooks.UserPromptSubmit is not a list');
  if (groups.some((g) => (g.hooks || []).some((h) => typeof h.command === 'string' && h.command.includes(HOOK)))) return null;
  groups.push({ hooks: [{ type: 'command', command: HOOK_COMMAND }] });
  return s;
}

/** Installs the human clock in a project; returns each file and what was (or would be) done. */
export function installClock(root: string, { dryRun = false, now = new Date() }: { dryRun?: boolean; now?: Date } = {}): ClockItem[] {
  const stamp = stampOf(now);
  const done: ClockItem[] = [];
  const write = (rel: string, text: string, what: string): void => {
    const changed = existsSync(join(root, rel));
    const item: ClockItem = { path: rel, what, backup: null };
    if (!dryRun) {
      if (changed) item.backup = backup(root, rel, stamp);
      mkdirSync(dirname(join(root, rel)), { recursive: true });
      writeFileSync(join(root, rel), text);
    }
    done.push(item);
  };

  const hook = readFileSync(SOURCE, 'utf8');
  const hookAt = join(root, HOOK);
  if (!existsSync(hookAt)) write(HOOK, hook, 'created');
  else if (readFileSync(hookAt, 'utf8') !== hook) write(HOOK, hook, "updated to this pedd's version");
  else done.push({ path: HOOK, what: 'already there' });

  const settingsRel = '.claude/settings.json';
  const settingsAt = join(root, settingsRel);
  let settings: Settings = {};
  if (existsSync(settingsAt)) {
    try {
      settings = JSON.parse(readFileSync(settingsAt, 'utf8')) as Settings;
    } catch {
      throw new ClockError(`${settingsRel} is not JSON: fix it, then run pedd init again`);
    }
  }
  const next = withHook(settings);
  if (next)
    write(
      settingsRel,
      JSON.stringify(next, null, 2) + '\n',
      existsSync(settingsAt) ? 'UserPromptSubmit hook added, the rest kept' : 'created with the UserPromptSubmit hook',
    );
  else done.push({ path: settingsRel, what: 'already there' });

  const attrsAt = join(root, '.gitattributes');
  const attrs = existsSync(attrsAt) ? readFileSync(attrsAt, 'utf8') : '';
  if (attrs.split('\n').some((l) => l.trim() === UNION)) done.push({ path: '.gitattributes', what: 'already there' });
  else
    write(
      '.gitattributes',
      `${attrs}${attrs && !attrs.endsWith('\n') ? '\n' : ''}${UNION}\n`,
      existsSync(attrsAt) ? 'union merge added' : 'created with the union merge',
    );
  return done;
}
