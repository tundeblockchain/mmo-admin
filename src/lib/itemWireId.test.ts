import { describe, expect, it } from 'vitest';
import {
  MAX_ITEM_WIRE_ID,
  WIRE_ID_DUPLICATE_ERROR,
  WIRE_ID_LOCKED_ERROR,
  WIRE_ID_RANGE_ERROR,
  WIRE_ID_REUSED_ERROR,
} from './catalogSchema';
import {
  collectUsedWireIds,
  isItemIdentityLocked,
  isPublishedItemId,
  nextFreeWireId,
  publishedItemRetiredMessage,
  publishedItemStabilityErrors,
  publishedItemWireChangedMessage,
  wireIdError,
} from './itemWireId';
import { createDefaultItem } from './catalogDefaults';
import type { ItemDefinition } from '../types/catalog';

function item(overrides: Partial<ItemDefinition>): ItemDefinition {
  return { ...createDefaultItem(), id: 'item', ...overrides };
}

describe('itemWireId', () => {
  it('suggests max existing plus one including published wire ids', () => {
    const draft = [item({ id: 'a', wireId: 2 }), item({ id: 'b', wireId: 4 })];
    const published = [item({ id: 'c', wireId: 7 })];

    expect(nextFreeWireId(draft, published)).toBe(8);
    expect(nextFreeWireId([], [])).toBe(1);
    expect(collectUsedWireIds(draft, published)).toEqual(new Set([2, 4, 7]));
  });

  it('does not suggest a gap left by a retired wire id', () => {
    const published = [item({ id: 'kept', wireId: 1 }), item({ id: 'later', wireId: 5 })];
    expect(nextFreeWireId([], published)).toBe(6);
  });

  it('rejects out of range, duplicate, reused, and locked wire ids', () => {
    const published = [item({ id: 'iron_shard', wireId: 1 })];
    const draft = [
      item({ id: 'iron_shard', wireId: 1 }),
      item({ id: 'copper_coil', wireId: 2 }),
    ];

    expect(wireIdError(item({ id: 'new', wireId: 0 }), draft, published)).toBe(WIRE_ID_RANGE_ERROR);
    expect(wireIdError(item({ id: 'new', wireId: MAX_ITEM_WIRE_ID + 1 }), draft, published)).toBe(
      WIRE_ID_RANGE_ERROR,
    );
    expect(wireIdError(draft[1], draft, published)).toBeNull();
    expect(wireIdError(item({ id: 'extra', wireId: 2 }), draft, published)).toBe(
      WIRE_ID_DUPLICATE_ERROR,
    );
    expect(wireIdError(item({ id: 'new', wireId: 1 }), draft, published)).toBe(WIRE_ID_REUSED_ERROR);
    expect(wireIdError(item({ id: 'iron_shard', wireId: 9 }), draft, published)).toBe(
      WIRE_ID_LOCKED_ERROR,
    );
  });

  it('treats blank ids as unpublished', () => {
    expect(isPublishedItemId([item({ id: 'iron_shard', wireId: 1 })], '')).toBe(false);
    expect(isPublishedItemId([item({ id: 'iron_shard', wireId: 1 })], 'iron_shard')).toBe(true);
  });

  it('locks identity until published items are ready', () => {
    expect(isItemIdentityLocked([], 'new_item', false)).toBe(true);
    expect(isItemIdentityLocked([], 'new_item', true)).toBe(false);
    expect(isItemIdentityLocked([item({ id: 'iron_shard', wireId: 1 })], 'iron_shard')).toBe(true);
  });

  it('reports missing or rewired published items', () => {
    const published = [item({ id: 'iron_shard', wireId: 1 })];

    expect(publishedItemStabilityErrors(published, published)).toEqual([]);
    expect(publishedItemStabilityErrors([item({ id: 'other', wireId: 2 })], published)).toEqual([
      publishedItemRetiredMessage('iron_shard', 1),
    ]);
    expect(publishedItemStabilityErrors([item({ id: 'iron_shard', wireId: 9 })], published)).toEqual([
      publishedItemWireChangedMessage('iron_shard', 1, 9),
    ]);
  });
});
