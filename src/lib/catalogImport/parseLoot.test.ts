import { describe, expect, it } from 'vitest';
import {
  ENUM_ERROR,
  UNKNOWN_REF_ERROR,
  WIRE_ID_DUPLICATE_ERROR,
} from '../catalogSchema';
import {
  publishedItemRetiredMessage,
  publishedItemWireChangedMessage,
} from '../itemWireId';
import { validateCatalogBundle } from './validateBundle';
import { parseItemDefinition } from './parseLoot';
import type { FieldError } from './types';
import type { ItemDefinition } from '../../types/catalog';

function validItem(overrides: Partial<ItemDefinition> = {}): ItemDefinition {
  return {
    id: 'iron_shard',
    wireId: 1,
    name: 'Iron Shard',
    iconRef: 'a.png',
    stackSize: 1,
    rarity: 'common',
    ...overrides,
  };
}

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
      parseItemDefinition(
        {
          id: 'iron_shard',
          wireId: 1,
          name: 'Iron Shard',
          iconRef: 'icons/items/iron_shard.png',
          stackSize: 99,
          rarity: 'mythic',
        },
        'item.0',
        errors,
      ),
    ).toBeUndefined();
    expect(errors).toContainEqual({ path: 'item.0.rarity', message: ENUM_ERROR });
  });

  it('rejects an import that drops or rewires a published item', () => {
    const published = [validItem()];
    const context = { publishedItems: published, publishedItemsReady: true as const };

    const dropped = validateCatalogBundle(
      { item: [validItem({ id: 'copper_coil', wireId: 2 })] },
      context,
    );
    expect(dropped.ok).toBe(false);
    if (!dropped.ok) {
      expect(dropped.errors).toContainEqual({
        path: 'item',
        message: publishedItemRetiredMessage('iron_shard', 1),
      });
    }

    const rewired = validateCatalogBundle({ item: [validItem({ wireId: 9 })] }, context);
    expect(rewired.ok).toBe(false);
    if (!rewired.ok) {
      expect(rewired.errors).toContainEqual({
        path: 'item',
        message: publishedItemWireChangedMessage('iron_shard', 1, 9),
      });
    }

    const intact = validateCatalogBundle({ item: published }, context);
    expect(intact.ok).toBe(true);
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
