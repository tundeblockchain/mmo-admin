import type {
  CatalogEntityData,
  CatalogType,
  ClassDefinition,
  CombatConstantsData,
  DropTableDefinition,
  ElementDefinition,
  ItemDefinition,
  MonsterDefinition,
  ResonanceDefinition,
  SkillDefinition,
  StatusDefinition,
} from '../../types/catalog';

export interface FieldError {
  path: string;
  message: string;
}

export interface CatalogBundle {
  versionTag?: string;
  class?: ClassDefinition[];
  skill?: SkillDefinition[];
  status?: StatusDefinition[];
  element?: ElementDefinition[];
  resonance?: ResonanceDefinition[];
  item?: ItemDefinition[];
  'drop-table'?: DropTableDefinition[];
  monster?: MonsterDefinition[];
  'combat-constants'?: CombatConstantsData;
}

export type BundleParseResult =
  | { ok: true; bundle: CatalogBundle }
  | { ok: false; errors: FieldError[] };

export type PublishTypeStatus = 'published' | 'skipped' | 'failed';

export interface PublishTypeResult {
  catalogType: CatalogType;
  status: PublishTypeStatus;
  version?: number;
  message?: string;
}

export interface PublishableDraft {
  catalogType: CatalogType;
  data: CatalogEntityData;
  releaseNotes?: string;
}

export const BUNDLE_LIST_TYPES = [
  'class',
  'skill',
  'status',
  'element',
  'resonance',
  'item',
  'drop-table',
  'monster',
] as const satisfies readonly CatalogType[];
