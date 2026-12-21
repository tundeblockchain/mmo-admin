import { describe, expect, it } from 'vitest';
import {
  ENUM_ERROR,
  MAX_LT_MIN_ERROR,
  MIN_0_INTEGER_ERROR,
  MIN_1_INTEGER_ERROR,
  RANGE_0_1_ERROR,
  REQUIRED_ERROR,
  UNKNOWN_REF_ERROR,
} from '../catalogSchema';
import { createDefaultDropTable, createDefaultItem, createDefaultMonster } from '../catalogDefaults';
import {
  getDropTableFieldErrors,
  getItemFieldErrors,
  getMonsterFieldErrors,
} from './lootValidation';
import type { DropTableDefinition, ItemDefinition, MonsterDefinition } from '../../types/catalog';

function item(overrides: Partial<ItemDefinition> = {}): ItemDefinition {
  return {
    ...createDefaultItem(),
    id: 'iron_shard',
    name: 'Iron Shard',
    iconRef: 'icons/items/iron_shard.png',
    ...overrides,
  };
}

describe('lootValidation', () => {
  it('accepts a valid item and rejects empty name, icon, stack, and rarity', () => {
    expect(getItemFieldErrors(item({ wireId: 1 }))).toEqual({});
    expect(getItemFieldErrors(item({ name: ' ', iconRef: '', stackSize: 0, rarity: 'mythic' as ItemDefinition['rarity'] }))).toEqual({
      name: REQUIRED_ERROR,
      iconRef: REQUIRED_ERROR,
      stackSize: MIN_1_INTEGER_ERROR,
      rarity: ENUM_ERROR,
    });
  });

  it('validates drop-table entries against published item ids', () => {
    const table: DropTableDefinition = {
      ...createDefaultDropTable(),
      id: 'rustback_drops',
      entries: [
        { itemId: '', chance: 1.2, minQuantity: 0, maxQuantity: 0 },
        { itemId: 'unknown', chance: 0.5, minQuantity: 3, maxQuantity: 1 },
      ],
    };

    expect(getDropTableFieldErrors(table, { publishedItemIds: new Set(['iron_shard']) })).toEqual({
      'entries.0.itemId': REQUIRED_ERROR,
      'entries.0.chance': RANGE_0_1_ERROR,
      'entries.0.minQuantity': MIN_1_INTEGER_ERROR,
      'entries.0.maxQuantity': MIN_1_INTEGER_ERROR,
      'entries.1.itemId': UNKNOWN_REF_ERROR,
      'entries.1.maxQuantity': MAX_LT_MIN_ERROR,
    });
  });

  it('accepts a drop entry whose chance is 0 or 1', () => {
    const table: DropTableDefinition = {
      id: 'ok',
      entries: [{ itemId: 'iron_shard', chance: 0, minQuantity: 1, maxQuantity: 1 }],
    };
    expect(getDropTableFieldErrors(table, { publishedItemIds: new Set(['iron_shard']) })).toEqual({});
  });

  it('validates monster rewards and published drop-table ids', () => {
    const monster: MonsterDefinition = {
      ...createDefaultMonster(),
      id: 'rustback_beetle',
      name: ' ',
      dropTableId: 'missing',
      xpReward: -1,
      moneyReward: -2,
    };

    expect(getMonsterFieldErrors(monster, { publishedDropTableIds: new Set(['rustback_drops']) })).toEqual({
      name: REQUIRED_ERROR,
      dropTableId: UNKNOWN_REF_ERROR,
      xpReward: MIN_0_INTEGER_ERROR,
      moneyReward: MIN_0_INTEGER_ERROR,
    });
  });
});
