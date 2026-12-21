import {
  ENUM_ERROR,
  MAX_LT_MIN_ERROR,
  MIN_0_INTEGER_ERROR,
  MIN_1_INTEGER_ERROR,
  REQUIRED_ERROR,
  UNKNOWN_REF_ERROR,
  WEAPON_TYPES,
} from '../catalogSchema';
import { ITEM_RARITIES, type DropTableDefinition, type ItemDefinition, type MonsterDefinition } from '../../types/catalog';
import { wireIdError } from '../itemWireId';
import { requireInteger, requireRange01, type FieldErrors } from './fieldRules';

export interface CatalogFieldContext {
  siblingItems?: readonly ItemDefinition[];
  publishedItems?: readonly ItemDefinition[];
  publishedItemsReady?: boolean;
  publishedItemIds?: ReadonlySet<string>;
  publishedDropTableIds?: ReadonlySet<string>;
}

function requireMinInteger(
  value: number,
  min: number,
  errors: FieldErrors,
  path: string,
  message: string,
): void {
  requireInteger(value, errors, path);
  if (errors[path] !== undefined) {
    return;
  }
  if (value < min) {
    errors[path] = message;
  }
}

export function getItemFieldErrors(
  item: ItemDefinition,
  context: CatalogFieldContext = {},
): FieldErrors {
  const errors: FieldErrors = {};
  if (item.name.trim() === '') {
    errors.name = REQUIRED_ERROR;
  }
  if (item.iconRef.trim() === '') {
    errors.iconRef = REQUIRED_ERROR;
  }
  requireMinInteger(item.stackSize, 1, errors, 'stackSize', MIN_1_INTEGER_ERROR);
  if (!(ITEM_RARITIES as readonly string[]).includes(item.rarity)) {
    errors.rarity = ENUM_ERROR;
  }
  if (
    item.weaponType !== undefined &&
    !(WEAPON_TYPES as readonly string[]).includes(item.weaponType)
  ) {
    errors.weaponType = ENUM_ERROR;
  }

  const wireError = wireIdError(
    item,
    context.siblingItems ?? [item],
    context.publishedItems ?? [],
  );
  if (wireError) {
    errors.wireId = wireError;
  }

  return errors;
}

export function getDropTableFieldErrors(
  table: DropTableDefinition,
  context: CatalogFieldContext = {},
): FieldErrors {
  const errors: FieldErrors = {};
  table.entries.forEach((entry, index) => {
    const prefix = `entries.${index}`;
    if (entry.itemId.trim() === '') {
      errors[`${prefix}.itemId`] = REQUIRED_ERROR;
    } else if (context.publishedItemIds && !context.publishedItemIds.has(entry.itemId)) {
      errors[`${prefix}.itemId`] = UNKNOWN_REF_ERROR;
    }

    requireRange01(entry.chance, errors, `${prefix}.chance`);
    requireMinInteger(entry.minQuantity, 1, errors, `${prefix}.minQuantity`, MIN_1_INTEGER_ERROR);
    requireMinInteger(entry.maxQuantity, 1, errors, `${prefix}.maxQuantity`, MIN_1_INTEGER_ERROR);
    if (
      errors[`${prefix}.minQuantity`] === undefined &&
      errors[`${prefix}.maxQuantity`] === undefined &&
      entry.maxQuantity < entry.minQuantity
    ) {
      errors[`${prefix}.maxQuantity`] = MAX_LT_MIN_ERROR;
    }
  });
  return errors;
}

export function getMonsterFieldErrors(
  monster: MonsterDefinition,
  context: CatalogFieldContext = {},
): FieldErrors {
  const errors: FieldErrors = {};
  if (monster.name.trim() === '') {
    errors.name = REQUIRED_ERROR;
  }
  if (monster.dropTableId.trim() === '') {
    errors.dropTableId = REQUIRED_ERROR;
  } else if (
    context.publishedDropTableIds &&
    !context.publishedDropTableIds.has(monster.dropTableId)
  ) {
    errors.dropTableId = UNKNOWN_REF_ERROR;
  }
  requireMinInteger(monster.xpReward, 0, errors, 'xpReward', MIN_0_INTEGER_ERROR);
  requireMinInteger(monster.moneyReward, 0, errors, 'moneyReward', MIN_0_INTEGER_ERROR);
  return errors;
}
