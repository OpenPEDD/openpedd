// @openpedd/reader: one reading of a spec, shared by the CLI, `pnpm run view` and OpenPEDD Cloud (ARCH-20).
// Every function works on the files the caller hands it, as path → text; none reads a disk except
// `renderMap` and `renderViews`, which read the pages shipped inside this package (and ELK, its dependency).
export { readSpec, readHistory, comparePaths, REQUIREMENT_STATUSES, leastAdvanced } from './spec.js';
export { readBusinessMap, PROCESS_MARKS, USE_CASE_KINDS } from './business-map.js';
export { readDefinition, writeDefinition, DEFINITION_STATUSES, ITEM_STATES } from './definition.js';
export { nextChangeId, changeIds } from './changes.js';
export { mapData, renderMap } from './map.js';
export { viewData, renderViews, toMermaid, scopeView, firstView, KINDS, VIEWS_FORMAT } from './views/index.js';
export { diffViews } from './views/diff.js';
export { localizeViews, labelOf, namesLocales } from './views/names.js';
export { readStages, STAGES, STAGE_STATES, PIECE_STATES } from './views/stages.js';
export { weigh, weighChange, deltaOf, WEIGHTS, SIGNALS, FAN_OUT_THRESHOLD } from './weight.js';
export { SWEEP_STAGES, FINDERS, stagesAhead, normalizeQuestion, questionProblems, mergeQuestions, isAsked, renderSheet, parseReply, whereItGoes, applyReply, applyAnswers, rewriteReopened, answersSoFar, decideByAi, pendingFor, ANSWERER, ANSWERER_LABEL } from './sweep.js';
export { changeDeltas, readSpecSection, checkTaskCommit, checkImplementationPr, checkChecklist, checkReport, checkDecisions } from './records.js';
export * as markdown from './markdown.js';
export const VERSION = '0.18.0';
