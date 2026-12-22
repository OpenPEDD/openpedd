// What a branch changed in the definition since it left the base, read from git: for `pedd affected` and `pedd check` (DEC-75).
import type { Crossing, Impact, NoImpact, Spec } from '@openpedd/reader';
import { changesBetween, crossings, isChangeId, readDefinition, readImpact, readNoImpact, readSpec } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { gitOut } from './lib/git.js';
import type { Workspace } from './lib/workspace.js';
import { filesAt } from './sources.js';

/** What a branch changed since it left the base, with the readings it came from. */
export interface Affected {
  impact: Impact;
  now: Spec;
  /** The commit the branch left the base at. */
  from: string;
  /** The developments this branch opens, each with where it came from. */
  developments: Development[];
  /** What the base changed since, and this branch crosses. */
  behind: Crossing[];
}

/** A development this branch opens: its definition, and where it came from. */
export interface Development {
  id: string;
  path: string;
  origin: string | null;
  noImpact: NoImpact[];
}

function opened(root: string, ws: Workspace, now: Spec, from: string): Development[] {
  const was = new Set([...(filesAt(root, from, [`${ws.spec}/changes/`]) ?? new Map()).keys()].map((p) => p.match(/\/changes\/(\w+-\d+)\//)?.[1]));
  const mine = new Set(now.paths.map((p) => p.match(/\/changes\/(\w+-\d+)\//)?.[1]));
  return [...mine]
    .filter((id): id is string => isChangeId(id) && !was.has(id))
    .map((id) => {
      const path = `${ws.spec}/changes/${id}/definition.md`;
      const { frontmatter, status } = readDefinition(now.documents.find((d) => d.path === path)?.text);
      // A definition with a status is a request's own: the client who made it is where it came from (ARCH-21).
      const origin = frontmatter.origin ? String(frontmatter.origin) : status ? 'request' : null;
      return { id, path, origin, noImpact: readNoImpact(now, id) };
    });
}

/** The impact of the working tree against `against`; null when there is no such commit, or none in common. */
export function affectedBy(root: string, ws: Workspace, against: string, model?: Spec): Affected | null {
  const from = gitOut(root, ['merge-base', against, 'HEAD'])?.trim();
  const was = from ? filesAt(root, from, [ws.spec]) : null;
  if (!from || !was) return null;
  const base = readSpec(was, { root: ws.spec });
  const now = model ?? readSpec(readFiles(root), { root: ws.spec });
  const developments = opened(root, ws, now, from);
  const impact = readImpact(
    base,
    now,
    developments.flatMap((d) => d.noImpact),
  );
  const tip = gitOut(root, ['rev-parse', `${against}^{commit}`])?.trim();
  const later = tip && tip !== from ? filesAt(root, against, [ws.spec]) : null;
  const behind = later ? crossings(now, impact.changed, changesBetween(base, readSpec(later, { root: ws.spec }))) : [];
  return { impact, now, from, developments, behind };
}
