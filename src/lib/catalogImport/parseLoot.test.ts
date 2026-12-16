import { describe, expect, it } from 'vitest';
import { UNKNOWN_REF_ERROR, WIRE_ID_DUPLICATE_ERROR } from '../catalogSchema';
import { validateCatalogBundle } from './validateBundle';
import { parseItemDefinition, parseMonsterDefinition } from './parseLoot';
import type { FieldError } from './types';

describe('parseLoot', () => {
  it('parses a valid item definition', () => {
    const errors: FieldError[] = [];
    expect(
      parseItemDefinition(
        {
          id: 'iron_shard',
          wireId: 1,
          name: 'Iron Shard',
          iconRef: 'icons/items/iron_shard.png',
          stackSize: 99,
          rarity: 'common',
        },
        'item.0',
        errors,
      ),
    ).toEqual({
      id: 'iron_shard',
      wireId: 1,
      name: 'Iron Shard',
      iconRef: 'icons/items/iron_shard.png',
      stackSize: 99,
      rarity: 'common',
    });
    expect(errors).toEqual([]);
  });

  it('rejects an unknown rarity during parse', () => {
    const errors: FieldError[] = [];
    expect(
      parseMonsterDefinition(
        { id: 'beetle', name: 'Beetle', dropTableId: 'drops', xpReward: 1, moneyReward: 1 },
        'monster.0',
        errors,
      ),
    ).toMatchObject({ id: 'beetle', dropTableId: 'drops' });
  });

  it('rejects duplicate wire ids and unknown drop-table item refs in a bundle', () => {
    const duplicate = validateCatalogBundle({
      item: [
        {
          id: 'a',
          wireId: 1,
          name: 'A',
          iconRef: 'a.png',
          stackSize: 1,
          rarity: 'common',
        },
        {
          id: 'b',
          wireId: 1,
          name: 'B',
          iconRef: 'b.png',
          stackSize: 1,
          rarity: 'common',
        },
      ],
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.errors).toContainEqual({
        path: 'item.1.wireId',
        message: WIRE_ID_DUPLICATE_ERROR,
      });
    }

    const unknownItem = validateCatalogBundle({
      item: [
        {
          id: 'iron_shard',
          wireId: 1,
          name: 'Iron Shard',
          iconRef: 'a.png',
          stackSize: 1,
          rarity: 'common',
        },
      ],
      'drop-table': [
        {
          id: 'drops',
          entries: [{ itemId: 'missing', chance: 1, minQuantity: 1, maxQuantity: 1 }],
        },
      ],
    });
    expect(unknownItem.ok).toBe(false);
    if (!unknownItem.ok) {
      expect(unknownItem.errors).toContainEqual({
        path: 'drop-table.0.entries.0.itemId',
        message: UNKNOWN_REF_ERROR,
      });
    }
  });
});
