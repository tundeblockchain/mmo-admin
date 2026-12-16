import type {
  CatalogType,
  ClassDefinition,
  DropTableDefinition,
  ElementDefinition,
  ItemDefinition,
  MonsterDefinition,
  ResonanceDefinition,
  SkillDefinition,
  StatusDefinition,
} from '../types/catalog';
import { getEntityId } from './catalogIds';

export const LIST_CATALOG_TYPES = [
  'class',
  'skill',
  'status',
  'element',
  'resonance',
  'item',
  'drop-table',
  'monster',
] as const;

export type ListCatalogType = (typeof LIST_CATALOG_TYPES)[number];

export interface CatalogDependent {
  catalogType: ListCatalogType;
  id: string;
  displayName: string;
}

export interface CatalogEntriesSnapshot {
  class?: ClassDefinition[];
  skill?: SkillDefinition[];
  status?: StatusDefinition[];
  element?: ElementDefinition[];
  resonance?: ResonanceDefinition[];
  item?: ItemDefinition[];
  'drop-table'?: DropTableDefinition[];
  monster?: MonsterDefinition[];
}

export type CatalogReadiness = Record<ListCatalogType, boolean>;

function dependentName(displayName: string, id: string): string {
  const trimmed = displayName.trim();
  return trimmed === '' ? id : trimmed;
}

function toDependent(
  catalogType: ListCatalogType,
  id: string,
  displayName: string,
): CatalogDependent {
  return { catalogType, id, displayName: dependentName(displayName, id) };
}

function skillReferencesStatus(skill: SkillDefinition, statusId: string): boolean {
  return (
    skill.coefficients.appliesStatus === statusId ||
    skill.stagger?.statusBuildup?.status === statusId
  );
}

function elementReferencesElement(element: ElementDefinition, elementId: string): boolean {
  if (element.elementId === elementId) {
    return false;
  }
  return (
    Object.prototype.hasOwnProperty.call(element.strongAgainst, elementId) ||
    Object.prototype.hasOwnProperty.call(element.weakAgainst, elementId)
  );
}

function requiredSnapshotTypes(catalogType: CatalogType): ListCatalogType[] {
  switch (catalogType) {
    case 'class':
    case 'status':
      return ['skill'];
    case 'element':
      return ['skill', 'element'];
    case 'resonance':
      return ['class'];
    case 'item':
      return ['drop-table'];
    case 'drop-table':
      return ['monster'];
    default:
      return [];
  }
}

export function isSnapshotReadyFor(
  catalogType: CatalogType,
  ready: CatalogReadiness,
): boolean {
  return requiredSnapshotTypes(catalogType).every((type) => ready[type]);
}

export function findCatalogDependents(
  catalogType: CatalogType,
  entityId: string,
  snapshot: CatalogEntriesSnapshot,
): CatalogDependent[] {
  if (entityId.trim() === '') {
    return [];
  }

  switch (catalogType) {
    case 'class':
      return (snapshot.skill ?? [])
        .filter((skill) => skill.classId === entityId)
        .map((skill) => toDependent('skill', getEntityId(skill, 'skill'), skill.displayName));
    case 'status':
      return (snapshot.skill ?? [])
        .filter((skill) => skillReferencesStatus(skill, entityId))
        .map((skill) => toDependent('skill', getEntityId(skill, 'skill'), skill.displayName));
    case 'element':
      return [
        ...(snapshot.skill ?? [])
          .filter((skill) => skill.coefficients.element === entityId)
          .map((skill) => toDependent('skill', getEntityId(skill, 'skill'), skill.displayName)),
        ...(snapshot.element ?? [])
          .filter((element) => elementReferencesElement(element, entityId))
          .map((element) =>
            toDependent('element', getEntityId(element, 'element'), element.displayName),
          ),
      ];
    case 'resonance':
      return (snapshot.class ?? [])
        .filter((classEntry) => classEntry.resonance === entityId)
        .map((classEntry) =>
          toDependent('class', getEntityId(classEntry, 'class'), classEntry.displayName),
        );
    case 'item':
      return (snapshot['drop-table'] ?? [])
        .filter((table) => table.entries.some((entry) => entry.itemId === entityId))
        .map((table) => toDependent('drop-table', table.id, table.id));
    case 'drop-table':
      return (snapshot.monster ?? [])
        .filter((monster) => monster.dropTableId === entityId)
        .map((monster) => toDependent('monster', monster.id, monster.name));
    default:
      return [];
  }
}
