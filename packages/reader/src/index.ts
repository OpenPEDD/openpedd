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

// The types of what the reader takes and gives, for a consumer that compiles against it (the Cloud).
export type { Files, Spec, SpecDocument, SectionTable, Requirement, Prd, Module, UnmappedModule, HistoryLine, ReadProblem } from './spec.js';
export type { Text, Table, Heading, FrontmatterValue, FrontmatterData, FrontmatterProblem } from './markdown.js';
export type { BusinessMap, BusinessProcess, BusinessRow, AsIsFile, ToBeFile, MapProcess, ProcessTable, UseCase, UseCaseExtend } from './business-map.js';
export type { Definition, DefinitionInput, DefinitionItem, Agreement } from './definition.js';
export type { ChangeSource } from './changes.js';
export type { MapData, MapStage, MapDoc, MapPiece, MapArtifact, MapSkill, MapGap, Piece, Block } from './map.js';
export type { ViewsData } from './views/index.js';
export type { View, ViewNode, ViewEdge, ViewEmpty, Matrix, Loose, ViewSources, BranchSource } from './views/common.js';
export type { Names, Localizable } from './views/names.js';
export type { ViewsDiff, KindDiff, DiffInput } from './views/diff.js';
export type { Scope, ScopeInput } from './views/scope.js';
export type { MermaidInput } from './views/mermaid.js';
export type { OpenAt, RenderViewsOptions } from './views/render.js';
export type { MountData, MountOptions, Mounted, Navigation } from './views/mount.js';
export type { Stages, Stage, StageRead, StageState, Piece as StagePiece, PieceState, Approval, ApprovedIn, Owner } from './views/stages.js';
export type { PrdSection, Missing, Flow, FlowStep, AlternateFlow, DocumentRequirement, DocumentCriterion, Metric } from './views/prd-document.js';
export type { Weight, Factor, WeighItem, Weighing, Delta, WeighedDelta, ChangeWeighing } from './weight.js';
export type { SweepState, SweepQuestion, SweepAnswer, NormalizedQuestion, QuestionOption, RawQuestion, ReplyAnswer } from './sweep.js';
export type { RecordCheck, RecordProblem, SpecSection, SectionCheck, ChecklistItem } from './records.js';
export const VERSION = '0.18.0';
