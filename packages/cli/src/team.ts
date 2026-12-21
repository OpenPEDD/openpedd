// The roles of a team (ENT-24, DEC-44) and who holds them: workspace.yaml `team` (ENT-16).
//
//   team:
//     kevinchenar: { email: kevin@studio.test, roles: [product-engineer, product-designer] }
//
// The key is the person's GitHub login, the one that approves; `email` is their git user.email, the
// `actor` of their trace events. A person holds one or more roles; a role is held by none or many.

/** A role of the catalog: the stages it works in and which of a change's two approvals it gives, the definition and the merge (ENT-24). */
export interface Role {
  stages: string[];
  approves: string[];
}

/** The catalog of ENT-24, by key. Its table in the spec is what a person reads; this is what pedd reads. */
export const ROLES: Record<string, Role> = {
  'product-engineer': {
    stages: ['map', 'specify', 'architect', 'design', 'plan', 'build', 'verify', 'accept', 'publish', 'measure'],
    approves: ['definition', 'merge'],
  },
  'product-manager': { stages: ['map', 'specify', 'accept', 'measure'], approves: ['definition', 'merge'] },
  'user-researcher': { stages: ['map', 'specify', 'design', 'measure'], approves: [] },
  'brand-designer': { stages: ['specify', 'design', 'publish'], approves: [] },
  'product-designer': { stages: ['specify', 'design', 'accept'], approves: ['merge'] },
  'content-designer': { stages: ['specify', 'design', 'publish'], approves: [] },
  'design-engineer': { stages: ['design', 'build'], approves: [] },
  'design-systems-engineer': { stages: ['design', 'build', 'verify'], approves: [] },
  'frontend-engineer': { stages: ['plan', 'build', 'verify'], approves: [] },
  engineer: { stages: ['architect', 'plan', 'build', 'verify', 'publish'], approves: ['definition'] },
  'accessibility-specialist': { stages: ['design', 'verify', 'accept'], approves: [] },
  'qa-engineer': { stages: ['plan', 'verify', 'accept'], approves: [] },
  'performance-analyst': { stages: ['specify', 'measure'], approves: [] },
};

export const NO_ROLE = 'no role';

/** One person of `team`. */
export interface Member {
  login: string;
  email: string | null;
  roles: string[];
}

export interface Team {
  members: Member[];
  problems: string[];
}

/** `team` of workspace.yaml as members, and what is wrong with it. Absent, the team is empty. */
export function teamOf(raw: unknown): Team {
  const members: Member[] = [],
    problems: string[] = [];
  if (raw == null) return { members, problems };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { members, problems: ['team: a block of `<GitHub login>: { email, roles: [...] }`'] };
  const emails = new Map<string, string>();
  for (const [login, v] of Object.entries(raw as Record<string, any>)) {
    const entry = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const roles = Array.isArray(entry.roles) ? entry.roles.map(String) : [];
    const email = typeof entry.email === 'string' && entry.email ? entry.email : null;
    if (!roles.length) problems.push(`team.${login}: holds no role; each person holds one or more (ENT-24)`);
    for (const r of roles)
      if (!ROLES[r]) problems.push(`team.${login}: "${r}" is not a role; the roles are ${Object.keys(ROLES).join(', ')} (ENT-24)`);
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
  if (!held?.length) return [NO_ROLE];
  const working = stage ? held.filter((r) => ROLES[r]?.stages.includes(stage)) : [];
  return working.length ? working : held;
}

// ---- What init recommends (FR-WSP-17) ---------------------------------------------------------

/** What the folder says about the product, read by `init`. */
export interface ProductSignals {
  /** A component on a web or mobile framework, or a new product (the template's apps are web apps). */
  screens: string | null;
  /** Storybook, or a `ui` package. */
  catalog: string | null;
  /** More than one locale, or a help center. */
  words: string | null;
  /** A product analytics library. */
  analytics: string | null;
  /** A public site: a landing component, or a new product (the template has one). */
  site?: string | null;
}

export const SCREEN_DEPS = [
  'next',
  'react',
  'react-dom',
  'vue',
  'nuxt',
  'svelte',
  '@sveltejs/kit',
  '@angular/core',
  'astro',
  'solid-js',
  'react-native',
  'expo',
];
export const ANALYTICS_DEPS = [
  'posthog-js',
  '@vercel/analytics',
  'mixpanel-browser',
  '@amplitude/analytics-browser',
  '@segment/analytics-next',
  'react-ga4',
  '@plausible/tracker',
];

export interface Recommended {
  role: string;
  why: string;
}

/** The roles the product needs, each with what in the folder asked for it (team.md, the roles a product needs). */
export function recommendRoles(s: ProductSignals): Recommended[] {
  const out: Recommended[] = [
    { role: 'product-manager', why: 'every product: someone decides what to build and accepts it' },
    { role: 'engineer', why: 'every product: someone builds what is behind it' },
  ];
  if (s.screens) {
    for (const role of ['product-designer', 'frontend-engineer', 'design-engineer', 'user-researcher', 'accessibility-specialist', 'qa-engineer'])
      out.push({ role, why: `screens: ${s.screens}` });
  }
  if (s.words) out.push({ role: 'content-designer', why: s.words });
  if (s.site) out.push({ role: 'brand-designer', why: `a public site: ${s.site}` });
  if (s.catalog) out.push({ role: 'design-systems-engineer', why: `a component catalog: ${s.catalog}` });
  if (s.analytics) out.push({ role: 'performance-analyst', why: `product analytics: ${s.analytics}` });
  return out;
}

/** A GitHub login guessed from a git email: GitHub's noreply address names it; otherwise its local part. */
export function guessLogin(email: string): string {
  const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i);
  return (noreply ? noreply[1] : email.split('@')[0]).replace(/[^A-Za-z0-9-]/g, '-').replace(/^-+|-+$/g, '') || 'someone';
}

/**
 * The roles proposed to one person: alone, `product-engineer`, who holds every gate; the first of
 * several, `product-engineer` too; each other, `engineer`. The person changes them.
 */
export function proposeRoles(index: number, people: number): string[] {
  return index === 0 || people === 1 ? ['product-engineer'] : ['engineer'];
}

/** The recommended roles nobody on the team holds by name; a `product-engineer` covers them meanwhile. */
export function uncovered(recommended: Recommended[], members: Member[]): Recommended[] {
  const held = new Set(members.flatMap((m) => m.roles));
  return recommended.filter((r) => !held.has(r.role));
}

/** `team:` of workspace.yaml for these members, one line each. */
export function teamYaml(members: Member[]): string {
  if (!members.length) return 'team: {}';
  return ['team:', ...members.map((m) => `  ${m.login}: { ${m.email ? `email: ${m.email}, ` : ''}roles: [${m.roles.join(', ')}] }`)].join('\n');
}
