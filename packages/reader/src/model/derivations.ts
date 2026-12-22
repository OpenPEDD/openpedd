// The derivations: the named steps that complete an item from others (ARCH-34, DEC-75). This is their only
// list: the order the items open in, what is left to review when one changes, and what a person confirms are
// read from it. The page of ARCH-34 shows it, and a test keeps both the same.

/** The three deliveries of a new project; a derivation with none repeats with each module. */
export type Delivery = 1 | 2 | 3;
/** The stage that defines what a derivation completes. */
export type DefiningStage = 'specify' | 'architect' | 'design';

export interface Derivation {
  key: string;
  name: string;
  /** The items it takes data from, by key: its sources. When one changes, what uses it is reviewed. */
  uses: string[];
  /** The item it completes. */
  completes: string;
  decides: string;
  confirms: string;
  stage: DefiningStage;
  /** At the start, the delivery it belongs to; null, with each module. */
  delivery: Delivery | null;
}

const CLIENT = 'The client';
const TEAM = 'The team';

/** In order: each uses only what an earlier one completed. */
export const DERIVATIONS: Derivation[] = [
  {
    key: 'goal-definition',
    name: 'Goal Definition',
    uses: [],
    completes: 'goal',
    decides: 'What is in and what is out',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 1,
  },
  {
    key: 'role-identification',
    name: 'Role Identification',
    uses: ['goal'],
    completes: 'roles',
    decides: 'Which functions are distinct, and what each answers for',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 1,
  },
  {
    key: 'process-assessment',
    name: 'Process Assessment',
    uses: ['goal', 'roles'],
    completes: 'initial-assessment',
    decides: 'Which work is in, and where each piece starts and ends today',
    confirms: 'Who does the work',
    stage: 'specify',
    delivery: 1,
  },
  {
    key: 'target-setting',
    name: 'Target Setting',
    uses: ['goal', 'initial-assessment'],
    completes: 'goal',
    decides: 'How much must be achieved, and by when',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 1,
  },
  {
    key: 'process-design',
    name: 'Process Design',
    uses: ['goal', 'roles', 'initial-assessment'],
    completes: 'processes',
    decides: 'How the work will be done',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'vocabulary-unification',
    name: 'Vocabulary Unification',
    uses: ['initial-assessment', 'processes'],
    completes: 'glossary',
    decides: 'The one name of each thing, and which are no longer used',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'rule-formulation',
    name: 'Rule Formulation',
    uses: ['initial-assessment', 'processes', 'glossary'],
    completes: 'rules',
    decides: 'What always holds, and what happens when it does not',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'entity-modeling',
    name: 'Entity Modeling',
    uses: ['processes', 'glossary', 'rules'],
    completes: 'entities',
    decides: 'What is kept, and the states it goes through',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'brand-definition',
    name: 'Brand Definition',
    uses: ['goal'],
    completes: 'brand',
    decides: 'How it is recognized and how it speaks',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'design-system-choice',
    name: 'Design System Choice',
    uses: ['brand'],
    completes: 'design-system',
    decides: 'Which library it starts from, and with which values of the brand',
    confirms: TEAM,
    stage: 'design',
    delivery: 2,
  },
  {
    key: 'use-case-identification',
    name: 'Use Case Identification',
    uses: ['goal', 'roles', 'processes', 'rules', 'entities'],
    completes: 'use-cases',
    decides: 'What each person can do with the system',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'module-proposal',
    name: 'Module Proposal',
    uses: ['processes', 'entities', 'use-cases'],
    completes: 'modules',
    decides: 'Which areas there are, and what each owns',
    confirms: TEAM,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'navigation-design',
    name: 'Navigation Design',
    uses: ['roles', 'processes', 'entities', 'modules', 'use-cases'],
    completes: 'screens-and-navigation',
    decides: 'What each role opens, and how it gets there',
    confirms: 'The client, walking it',
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'module-confirmation',
    name: 'Module Confirmation',
    uses: ['modules', 'screens-and-navigation'],
    completes: 'modules',
    decides: 'Whether the cut holds, and in which order they are built',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 2,
  },
  {
    key: 'quality-specification',
    name: 'Quality Specification',
    uses: ['goal', 'roles', 'processes'],
    completes: 'general-requirements',
    decides: 'How well it must perform, and how that is measured',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 3,
  },
  {
    key: 'component-design',
    name: 'Component Design',
    uses: ['design-system', 'general-requirements', 'screens-and-navigation'],
    completes: 'design-system',
    decides: 'Which pieces every screen is built with',
    confirms: TEAM,
    stage: 'design',
    delivery: 3,
  },
  {
    key: 'permission-assignment',
    name: 'Permission Assignment',
    uses: ['roles', 'processes', 'modules', 'use-cases', 'screens-and-navigation'],
    completes: 'permissions',
    decides: 'Who may do what, and on which rows',
    confirms: CLIENT,
    stage: 'specify',
    delivery: 3,
  },
  {
    key: 'system-design',
    name: 'System Design',
    uses: ['goal', 'processes', 'general-requirements', 'modules'],
    completes: 'system',
    decides: 'Which blocks there are, and how they connect',
    confirms: TEAM,
    stage: 'architect',
    delivery: 3,
  },
  {
    key: 'environment-planning',
    name: 'Environment Planning',
    uses: ['goal', 'general-requirements', 'system'],
    completes: 'environments',
    decides: 'Which copies there are, where each runs, and how it recovers',
    confirms: TEAM,
    stage: 'architect',
    delivery: 3,
  },
  {
    key: 'authentication-design',
    name: 'Authentication Design',
    uses: ['roles', 'system', 'environments'],
    completes: 'authentication',
    decides: 'How each person gets in, through each access point',
    confirms: TEAM,
    stage: 'architect',
    delivery: 3,
  },
  {
    key: 'external-system-identification',
    name: 'External System Identification',
    uses: ['processes', 'use-cases', 'system'],
    completes: 'integrations',
    decides: 'Who it must connect with, and whether there is access yet',
    confirms: 'The client and the team',
    stage: 'specify',
    delivery: 3,
  },
  {
    key: 'functional-specification',
    name: 'Functional Specification',
    uses: [
      'processes',
      'rules',
      'entities',
      'general-requirements',
      'design-system',
      'modules',
      'use-cases',
      'screens-and-navigation',
      'permissions',
    ],
    completes: 'prd',
    decides: 'What the system does for each purpose, and how it is proved',
    confirms: CLIENT,
    stage: 'specify',
    delivery: null,
  },
  {
    key: 'storage-design',
    name: 'Storage Design',
    uses: ['entities', 'permissions', 'environments', 'prd'],
    completes: 'data',
    decides: 'Whose each row is, and what protects it',
    confirms: TEAM,
    stage: 'architect',
    delivery: null,
  },
  {
    key: 'seed-data-preparation',
    name: 'Seed Data Preparation',
    uses: ['initial-assessment', 'entities', 'data'],
    completes: 'seed-data',
    decides: 'What is brought in, how it is transformed, and who validates it',
    confirms: CLIENT,
    stage: 'architect',
    delivery: null,
  },
  {
    key: 'operation-definition',
    name: 'Operation Definition',
    uses: ['entities', 'permissions', 'authentication', 'prd', 'data', 'environments', 'integrations'],
    completes: 'integrations',
    decides: 'What goes in and out, and what happens when it fails',
    confirms: TEAM,
    stage: 'architect',
    delivery: null,
  },
];

/** What each delivery of a new project is, and what accepting it unlocks (ARCH-34). */
export const DELIVERIES: { n: Delivery; name: string; unlocks: string }[] = [
  { n: 1, name: 'Business Summary', unlocks: 'The mockup' },
  { n: 2, name: 'Mockup', unlocks: 'The rest of the definition' },
  { n: 3, name: 'Full Definition', unlocks: 'The first module' },
];

/** The items a change of `item` may reach directly: those some derivation completes from it. */
export const reaches = (item: string): Set<string> =>
  new Set(DERIVATIONS.filter((d) => d.uses.includes(item) && d.completes !== item).map((d) => d.completes));

/** What an item needs before it opens: the sources of the first derivation that completes it. */
export const neededBy = (item: string): string[] => DERIVATIONS.find((d) => d.completes === item)?.uses ?? [];

/** The stage that defines an item: that of the last derivation that completes it, but `integrations`, begun by `specify`. */
export const stageOf = (item: string): DefiningStage => DERIVATIONS.findLast((d) => d.completes === item)?.stage ?? 'specify';
