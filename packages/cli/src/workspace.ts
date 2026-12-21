// workspace.yaml (ENT-16), read as the subset of YAML it is written in: `key: value`, nested blocks by
// indentation, `- item` lists, and flow `{ a: b }` / `[a, b]` values. Comments are dropped.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** A value of the YAML subset: a scalar, a list or a block. */
export type YamlValue = string | number | boolean | null | YamlValue[] | YamlObject;
export interface YamlObject {
  [key: string]: YamlValue;
}

/** The patterns of each kind of work branch, and the base (ARCH-06). */
export type Branches = typeof BRANCH_DEFAULTS & Record<string, string>;

/**
 * workspace.yaml as parsed. It is input written by hand, so only the fields pedd reads are named;
 * each is as loose as the file may write it.
 */
export interface WorkspaceData {
  paths?: { spec?: string; [key: string]: any };
  branches?: Record<string, string>;
  environments?: any;
  budgets?: Record<string, number>;
  [key: string]: any;
}

/** The workspace of a repository: what `readWorkspace` gives. */
export interface Workspace {
  data: WorkspaceData;
  found: boolean;
  spec: string;
  branches: Branches;
  production: string;
  /** The branches a finished change goes through, in order: the base, then each environment's, production last (ARCH-08). */
  promotion: string[];
  budgets: Record<string, number>;
}

/**
 * The defaults of `branches` (ARCH-06, configuration). A change has one branch, chained or not, an
 * urgent fix included (DEC-48, DEC-55); the stage branches and `hotfix/` are gone.
 */
export const BRANCH_DEFAULTS = {
  base: 'dev',
  change: '{prefix}/{slug}',
  edit: 'edit/{change}-{n}',
};

/** A line without its comment: a `#` outside quotes that starts the line or follows a space. */
function uncomment(line: string): string {
  let q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'") q = c;
    else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i).trimEnd();
  }
  return line.trimEnd();
}

/** Splits a flow collection's inside at its top-level commas. */
function splitFlow(s: string): string[] {
  const out: string[] = [];
  let depth = 0,
    q: string | null = null,
    cur = '';
  for (const c of s) {
    if (q) {
      cur += c;
      if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'") q = c;
    if (c === '{' || c === '[') depth++;
    if (c === '}' || c === ']') depth--;
    if (c === ',' && depth === 0) {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter((x) => x !== '');
}

/** One scalar or flow value. */
export function value(raw: string): YamlValue {
  const s = raw.trim();
  if (s === '') return null;
  if (s.startsWith('{') && s.endsWith('}')) {
    return Object.fromEntries(
      splitFlow(s.slice(1, -1)).map((kv) => {
        const at = kv.indexOf(':');
        return [kv.slice(0, at).trim(), value(kv.slice(at + 1))];
      }),
    );
  }
  if (s.startsWith('[') && s.endsWith(']')) return splitFlow(s.slice(1, -1)).map(value);
  const q = s.match(/^"(.*)"$/) || s.match(/^'(.*)'$/);
  if (q) return q[1];
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

/** The YAML subset of workspace.yaml, as plain data. */
export function parseYaml(text: string | null | undefined): YamlValue {
  const lines = (text || '')
    .split('\n')
    .map(uncomment)
    .filter((l) => l.trim() !== '' && l.trim() !== '---');
  let i = 0;
  const indent = (l: string) => l.match(/^ */)![0].length;
  function block(level: number): YamlValue {
    const first = lines[i];
    if (first.trim().startsWith('- ')) {
      const list: YamlValue[] = [];
      while (i < lines.length && indent(lines[i]) === level && lines[i].trim().startsWith('- ')) {
        list.push(value(lines[i].trim().slice(2)));
        i++;
      }
      return list;
    }
    const obj: YamlObject = {};
    while (i < lines.length && indent(lines[i]) === level) {
      const m = lines[i].trim().match(/^([^:]+):(?:\s+(.*))?$/);
      i++;
      if (!m) continue;
      const key = m[1].trim().replace(/^["']|["']$/g, '');
      if (m[2] !== undefined && m[2].trim() !== '') obj[key] = value(m[2]);
      else if (i < lines.length && (indent(lines[i]) > level || (indent(lines[i]) === level && lines[i].trim().startsWith('- '))))
        obj[key] = block(indent(lines[i]));
      else obj[key] = null;
    }
    return obj;
  }
  return lines.length ? block(indent(lines[0])) : {};
}

/** The base, then the environments' branches as listed. One that is also the base is where the list starts. */
function promotionOf(base: string, envs: string[], production: string): string[] {
  const listed = envs.length ? envs : [production];
  return [...new Set([base, ...listed.slice(listed.indexOf(base) + 1)])];
}

/**
 * The workspace of a repository: workspace.yaml at its root, with the branch names filled from the
 * defaults, the spec's folder and the production branch (the environment marked `public`, ARCH-08).
 */
export function readWorkspace(root: string): Workspace {
  const path = join(root, 'workspace.yaml');
  const data = (existsSync(path) ? parseYaml(readFileSync(path, 'utf8')) : {}) as WorkspaceData;
  const envs = Array.isArray(data.environments) ? data.environments : [];
  const branches = { ...BRANCH_DEFAULTS, ...(data.branches || {}) };
  const pub = envs.find((e: any) => e && e.public === true) || envs[envs.length - 1];
  const production = pub?.branch || 'main';
  return {
    data,
    found: existsSync(path),
    spec: data.paths?.spec || 'spec',
    branches,
    production,
    promotion: promotionOf(branches.base, envs.map((e: any) => e?.branch).filter(Boolean), production),
    budgets: data.budgets || {},
  };
}
