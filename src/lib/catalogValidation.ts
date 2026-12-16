import { draftHasInvalidIds } from './catalogIds';
import { publishedItemStabilityErrors } from './itemWireId';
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
} from '../types/catalog';
import { hasErrors, type FieldErrors } from './validation/fieldRules';
import { getCombatConstantsFieldErrors } from './validation/combatValidation';
import {
  getClassFieldErrors,
  getElementFieldErrors,
  getResonanceFieldErrors,
  getStatusFieldErrors,
} from './validation/entityValidation';
import {
  getDropTableFieldErrors,
  getItemFieldErrors,
  getMonsterFieldErrors,
  type CatalogFieldContext,
} from './validation/lootValidation';
import { getSkillFieldErrors } from './validation/skillValidation';

export type { FieldErrors } from './validation/fieldRules';
export type { CatalogFieldContext } from './validation/lootValidation';
export { getClassFieldErrors } from './validation/entityValidation';
export { getSkillFieldErrors } from './validation/skillValidation';
export { getStatusFieldErrors, getElementFieldErrors, getResonanceFieldErrors } from './validation/entityValidation';
export { getCombatConstantsFieldErrors } from './validation/combatValidation';
export { getItemFieldErrors, getDropTableFieldErrors, getMonsterFieldErrors } from './validation/lootValidation';

export function getEntityFieldErrors(
  entity: unknown,
  catalogType: CatalogType,
  context: CatalogFieldContext = {},
): FieldErrors {
  switch (catalogType) {
    case 'class':
      return getClassFieldErrors(entity as ClassDefinition);
    case 'skill':
      return getSkillFieldErrors(entity as SkillDefinition);
    case 'status':
      return getStatusFieldErrors(entity as StatusDefinition);
    case 'element':
      return getElementFieldErrors(entity as ElementDefinition);
    case 'resonance':
      return getResonanceFieldErrors(entity as ResonanceDefinition);
    case 'item':
      return getItemFieldErrors(entity as ItemDefinition, context);
    case 'drop-table':
      return getDropTableFieldErrors(entity as DropTableDefinition, context);
    case 'monster':
      return getMonsterFieldErrors(entity as MonsterDefinition, context);
    case 'combat-constants':
      return getCombatConstantsFieldErrors(entity as CombatConstantsData);
  }
}

export function draftHasFieldErrors(
  data: CatalogEntityData,
  catalogType: CatalogType,
  context: CatalogFieldContext = {},
): boolean {
  if (catalogType === 'combat-constants') {
    return hasErrors(getCombatConstantsFieldErrors(data as CombatConstantsData));
  }

  const siblingContext =
    catalogType === 'item' && Array.isArray(data)
      ? { ...context, siblingItems: data as ItemDefinition[] }
      : context;

  return (data as unknown[]).some((entity) =>
    hasErrors(getEntityFieldErrors(entity, catalogType, siblingContext)),
  );
}

export function draftHasValidationErrors(
  data: CatalogEntityData,
  catalogType: CatalogType,
  context: CatalogFieldContext = {},
): boolean {
  if (catalogType === 'item') {
    if (context.publishedItemsReady === false) {
      return true;
    }
    if (
      Array.isArray(data) &&
      context.publishedItems !== undefined &&
      publishedItemStabilityErrors(data as ItemDefinition[], context.publishedItems).length > 0
    ) {
      return true;
    }
  }
  return draftHasInvalidIds(data, catalogType) || draftHasFieldErrors(data, catalogType, context);
}
