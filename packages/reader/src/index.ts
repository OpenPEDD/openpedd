// @openpedd/reader: one reading of a spec, shared by the CLI, `pnpm run view` and OpenPEDD Cloud (ARCH-20).
// Every function works on the files the caller hands it, as path → text; none reads a disk except
// `renderMap` and `renderViews`, which read the pages shipped inside this package (and ELK, its dependency).

export type { Block, MapArtifact, MapData, MapDoc, MapGap, MapPiece, MapSkill, MapStage, Piece } from './map/map.js';
export { mapData, renderMap } from './map/map.js';
export type { FrontmatterData, FrontmatterProblem, FrontmatterValue, Heading, Table, Text } from './markdown.js';
export * as markdown from './markdown.js';
export type { Business, BusinessFinding, Objective, ProcessRead, RoleRead } from './model/business.js';
export { readBusiness } from './model/business.js';
export type {
  AsIsFile,
  BusinessMap,
  BusinessProcess,
  BusinessRow,
  MapProcess,
  PlannedVersion,
  ProcessTable,
  ToBeFile,
  UseCase,
  UseCaseExtend,
} from './model/business-map.js';
export { isOldMapFile, MAP_FILES, PROCESS_MARKS, readBusinessMap, USE_CASE_KINDS } from './model/business-map.js';
export type { ChangeSource } from './model/changes.js';
export { changeIds, isChangeId, nextChangeId } from './model/changes.js';
export type { Checklist, ChecklistItem } from './model/checklist.js';
export { readChecklist, SETTLED_STATES, startChecklist } from './model/checklist.js';
export type { Comparison, ItemCompared } from './model/comparison.js';
export { COMPARISONS, isRoute, readComparison, routeOf } from './model/comparison.js';
export type { Agreement, Definition, DefinitionInput, DefinitionItem } from './model/definition.js';
export { DEFINITION_STATUSES, ITEM_STATES, readDefinition, writeDefinition } from './model/definition.js';
export type { DefiningStage, Delivery, Derivation } from './model/derivations.js';
export { DELIVERIES, DERIVATIONS, neededBy, reaches, stageOf } from './model/derivations.js';
export type { EntitiesDraft, TablesDraft } from './model/drafts.js';
export { draftEntities, draftTables } from './model/drafts.js';
export type { FlowForm, FormEnd, FormPath, FormStep } from './model/flow-form.js';
export { flowForm } from './model/flow-form.js';
export type {
  ChangeKind,
  Crossing,
  DevelopmentGroup,
  DevelopmentType,
  ElementChange,
  Impact,
  ItemImpact,
  ItemState,
  NoImpact,
  SpecElement,
  ToReview,
} from './model/impact.js';
export { changesBetween, crossings, DEVELOPMENT_TYPES, readElements, readImpact, readNoImpact, typeOf } from './model/impact.js';
export type { Item, ItemPart, ItemRead, ItemsOptions } from './model/items.js';
export { ITEMS, readItems } from './model/items.js';
export type { AlternateFlow, DocumentCriterion, DocumentRequirement, Flow, FlowStep, Metric, Missing, PrdSection } from './model/prd-document.js';
export type { Column, ForeignKey, Schema, SchemaSource, Table as SchemaTable, TablePolicy } from './model/schema.js';
export { readSchema, SCHEMA_FORMATS, schemaFiles, schemaFolders } from './model/schema.js';
// The types of what the reader takes and gives, for a consumer that compiles against it (the Cloud).
export type { Files, HistoryLine, Module, Prd, ReadProblem, Requirement, SectionTable, Spec, SpecDocument, UnmappedModule } from './model/spec.js';
export { comparePaths, leastAdvanced, REQUIREMENT_STATUSES, readHistory, readSpec } from './model/spec.js';
export type { SizedChange, SystemUseCase, UseCaseFinding, UseCaseSize, UseCases } from './model/use-cases.js';
export { readUseCases, sizeChange, sizeOf, USE_CASE_POINTS } from './model/use-cases.js';
export type { BranchSource, Loose, Matrix, View, ViewEdge, ViewEmpty, ViewNode, ViewSources } from './views/common.js';
export type { DiffInput, KindDiff, ViewsDiff } from './views/diff.js';
export { diffViews } from './views/diff.js';
export { localesOf } from './views/glossary.js';
export type { ViewsData } from './views/index.js';
export { firstView, KINDS, renderViews, scopeView, toMermaid, VIEWS_FORMAT, viewData } from './views/index.js';
export type { MermaidInput } from './views/mermaid.js';
export type { MountData, Mounted, MountOptions, Navigation } from './views/mount.js';
export type { Localizable, Names } from './views/names.js';
export { labelOf, localizeViews, namesLocales } from './views/names.js';
export type { OpenAt, RenderViewsOptions } from './views/render.js';
export type { Scope, ScopeInput } from './views/scope.js';
export type { Approval, ApprovedIn, Owner, Piece as StagePiece, PieceState, Stage, StageRead, StageState, Stages } from './views/stages.js';
export { PIECE_STATES, readStages, STAGE_STATES, STAGES } from './views/stages.js';
export const VERSION = '0.32.0';
