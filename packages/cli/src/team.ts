// The roles of a team (ENT-24, DEC-44) and who holds them: workspace.yaml `team` (ENT-16).
//
//   team:
//     kevinchenar: { email: kevin@studio.test, roles: [product-engineer, product-designer] }
//
// The key is the person's GitHub login, the one that approves; `email` is their git user.email, the
// `actor` of their trace events. A person holds one or more roles; a role is held by none or many.

/** A role of the catalog: the stages it works in and the gates it approves (ENT-24). */
export interface Role { stages: string[]; approves: string[] }

/** The catalog of ENT-24, by key. Its table in the spec is what a person reads; this is what pedd reads. */
export const ROLES: Record<string, Role> = {
  'product-engineer': { stages: ['map', 'specify', 'architect', 'design', 'plan', 'build', 'verify', 'accept', 'publish', 'measure'], approves: ['spec-approval', 'architecture-merge', 'design-merge', 'acceptance-merge'] },
  'product-manager': { stages: ['map', 'specify', 'accept', 'measure'], approves: ['spec-approval', 'acceptance-merge'] },
  'user-researcher': { stages: ['map', 'specify', 'design', 'measure'], approves: [] },
  'product-designer': { stages: ['specify', 'design', 'accept'], approves: ['design-merge'] },
  'content-designer': { stages: ['specify', 'design', 'publish'], approves: [] },
  'design-engineer': { stages: ['design', 'build'], approves: [] },
  'design-systems-engineer': { stages: ['design', 'build', 'verify'], approves: [] },
  'frontend-engineer': { stages: ['plan', 'build', 'verify'], approves: [] },
  'engineer': { stages: ['architect', 'plan', 'build', 'verify', 'publish'], approves: ['architecture-merge'] },
  'accessibility-specialist': { stages: ['design', 'verify', 'accept'], approves: [] },
  'qa-engineer': { stages: ['plan', 'verify', 'accept'], approves: [] },
  'performance-analyst': { stages: ['specify', 'measure'], approves: [] },
};

export const NO_ROLE = 'no role';

/** One person of `team`. */
export interface Member { login: string; email: string | null; roles: string[] }

export interface Team { members: Member[]; problems: string[] }

/** `team` of workspace.yaml as members, and what is wrong with it. Absent, the team is empty. */
export function teamOf(raw: unknown): Team {
  const members: Member[] = [], problems: string[] = [];
  if (raw == null) return { members, problems };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { members, problems: ['team: a block of `<GitHub login>: { email, roles: [...] }`'] };
  const emails = new Map<string, string>();
  for (const [login, v] of Object.entries(raw as Record<string, any>)) {
    const entry = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const roles = Array.isArray(entry.roles) ? entry.roles.map(String) : [];
    const email = typeof entry.email === 'string' && entry.email ? entry.email : null;
    if (!roles.length) problems.push(`team.${login}: holds no role; each person holds one or more (ENT-24)`);
    for (const r of roles) if (!ROLES[r]) problems.push(`team.${login}: "${r}" is not a role; the roles are ${Object.keys(ROLES).join(', ')} (ENT-24)`);
    if (email) {
      if (emails.has(email)) problems.push(`team.${login}: ${email} is also ${emails.get(email)}'s; one email is one person`);
      emails.set(email, login);
    }
    members.push({ login, email, roles: roles.filter((r: string) => ROLES[r]) });
  }
  return { members, problems };
}

/** Each email of the team, to the roles its person holds: what `pedd time` reads `actor` with. */
export function rolesByEmail(team: Team): Record<string, string[]> {
  return Object.fromEntries(team.members.filter((m) => m.email && m.roles.length).map((m) => [m.email as string, m.roles]));
}

/**
 * The roles a person's time in a stage belongs to (DEC-44): those of theirs that work in that stage;
 * when none does, or outside any step, all of theirs. Without a role in the team, `no role`.
 */
export function rolesFor(held: string[] | undefined, stage: string | null): string[] {
  if (!held || !held.length) return [NO_ROLE];
  const working = stage ? held.filter((r) => ROLES[r]?.stages.includes(stage)) : [];
  return working.length ? working : held;
}
