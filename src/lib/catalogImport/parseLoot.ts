import { ENUM_ERROR, ITEM_RARITIES, OBJECT_ERROR, WEAPON_TYPES } from '../catalogSchema';
import type {
  DropTableDefinition,
  DropTableEntry,
  ItemDefinition,
  ItemRarity,
  MonsterDefinition,
  WeaponType,
} from '../../types/catalog';
import {
  isRecord,
  pushError,
  readArray,
  readEnum,
  readNumber,
  readOptionalString,
  readString,
} from './parseHelpers';
import type { FieldError } from './types';

export function parseItemDefinition(
  value: unknown,
  path: string,
  errors: FieldError[],
): ItemDefinition | undefined {
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }

  const id = readString(value, 'id', `${path}.id`, errors);
  const wireId = readNumber(value, 'wireId', `${path}.wireId`, errors);
  const name = readString(value, 'name', `${path}.name`, errors);
  const iconRef = readString(value, 'iconRef', `${path}.iconRef`, errors);
  const stackSize = readNumber(value, 'stackSize', `${path}.stackSize`, errors);
  const rarityRaw = readString(value, 'rarity', `${path}.rarity`, errors);
  const rarity = readEnum<ItemRarity>(rarityRaw, ITEM_RARITIES, `${path}.rarity`, errors, ENUM_ERROR);
  const weaponType = parseOptionalWeaponType(value, `${path}.weaponType`, errors);

  if (
    id === undefined ||
    wireId === undefined ||
    name === undefined ||
    iconRef === undefined ||
    stackSize === undefined ||
    rarity === undefined ||
    weaponType === undefined
  ) {
    return undefined;
  }

  return {
    id,
    wireId,
    name,
    iconRef,
    stackSize,
    rarity,
    ...(weaponType ? { weaponType } : {}),
  };
}

function parseOptionalWeaponType(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): WeaponType | null | undefined {
  const raw = readOptionalString(record, 'weaponType', path, errors);
  if (raw === undefined) {
    return 'weaponType' in record ? undefined : null;
  }
  return readEnum<WeaponType>(raw, WEAPON_TYPES, path, errors, ENUM_ERROR) ?? undefined;
}

export function parseDropTableDefinition(
  value: unknown,
  path: string,
  errors: FieldError[],
): DropTableDefinition | undefined {
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }

  const id = readString(value, 'id', `${path}.id`, errors);
  const rawEntries = readArray(value, 'entries', `${path}.entries`, errors);
  const entries = rawEntries ? parseDropTableEntries(rawEntries, `${path}.entries`, errors) : undefined;

  if (id === undefined || entries === undefined) {
    return undefined;
  }

  return { id, entries };
}

export function parseMonsterDefinition(
  value: unknown,
  path: string,
  errors: FieldError[],
): MonsterDefinition | undefined {
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }

  const id = readString(value, 'id', `${path}.id`, errors);
  const name = readString(value, 'name', `${path}.name`, errors);
  const dropTableId = readString(value, 'dropTableId', `${path}.dropTableId`, errors);
  const xpReward = readNumber(value, 'xpReward', `${path}.xpReward`, errors);
  const moneyReward = readNumber(value, 'moneyReward', `${path}.moneyReward`, errors);

  if (
    id === undefined ||
    name === undefined ||
    dropTableId === undefined ||
    xpReward === undefined ||
    moneyReward === undefined
  ) {
    return undefined;
  }

  return { id, name, dropTableId, xpReward, moneyReward };
}

function parseDropTableEntries(
  entries: unknown[],
  path: string,
  errors: FieldError[],
): DropTableEntry[] | undefined {
  const parsed: DropTableEntry[] = [];
  let valid = true;
  entries.forEach((entry, index) => {
    const parsedEntry = parseDropTableEntry(entry, `${path}.${index}`, errors);
    if (!parsedEntry) {
      valid = false;
      return;
    }
    parsed.push(parsedEntry);
  });
  return valid ? parsed : undefined;
}

function parseDropTableEntry(
  value: unknown,
  path: string,
  errors: FieldError[],
): DropTableEntry | undefined {
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }
  const itemId = readString(value, 'itemId', `${path}.itemId`, errors);
  const chance = readNumber(value, 'chance', `${path}.chance`, errors);
  const minQuantity = readNumber(value, 'minQuantity', `${path}.minQuantity`, errors);
  const maxQuantity = readNumber(value, 'maxQuantity', `${path}.maxQuantity`, errors);
  if (
    itemId === undefined ||
    chance === undefined ||
    minQuantity === undefined ||
    maxQuantity === undefined
  ) {
    return undefined;
  }
  return { itemId, chance, minQuantity, maxQuantity };
}
