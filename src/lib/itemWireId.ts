import {
  MAX_ITEM_WIRE_ID,
  MIN_ITEM_WIRE_ID,
  WIRE_ID_DUPLICATE_ERROR,
  WIRE_ID_LOCKED_ERROR,
  WIRE_ID_RANGE_ERROR,
  WIRE_ID_REUSED_ERROR,
} from './catalogSchema';
import type { ItemDefinition } from '../types/catalog';

export { MAX_ITEM_WIRE_ID, MIN_ITEM_WIRE_ID };

export function isValidWireId(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_ITEM_WIRE_ID && value <= MAX_ITEM_WIRE_ID;
}

export function collectUsedWireIds(
  draftItems: readonly ItemDefinition[],
  publishedItems: readonly ItemDefinition[],
): Set<number> {
  const used = new Set<number>();
  for (const item of [...publishedItems, ...draftItems]) {
    if (isValidWireId(item.wireId)) {
      used.add(item.wireId);
    }
  }
  return used;
}

export function nextFreeWireId(
  draftItems: readonly ItemDefinition[],
  publishedItems: readonly ItemDefinition[],
): number {
  const used = collectUsedWireIds(draftItems, publishedItems);
  const maxUsed = used.size === 0 ? 0 : Math.max(...used);
  const next = maxUsed + 1;
  return next <= MAX_ITEM_WIRE_ID ? next : MAX_ITEM_WIRE_ID;
}

export function publishedItemById(
  publishedItems: readonly ItemDefinition[],
  itemId: string,
): ItemDefinition | undefined {
  return publishedItems.find((item) => item.id === itemId);
}

export function isPublishedItemId(
  publishedItems: readonly ItemDefinition[],
  itemId: string,
): boolean {
  return itemId.trim() !== '' && publishedItemById(publishedItems, itemId) !== undefined;
}

export function wireIdError(
  item: ItemDefinition,
  siblingItems: readonly ItemDefinition[],
  publishedItems: readonly ItemDefinition[],
): string | null {
  if (!isValidWireId(item.wireId)) {
    return WIRE_ID_RANGE_ERROR;
  }

  const published = publishedItemById(publishedItems, item.id);
  if (published && published.wireId !== item.wireId) {
    return WIRE_ID_LOCKED_ERROR;
  }

  const publishedOwner = publishedItems.find((entry) => entry.wireId === item.wireId);
  if (publishedOwner && publishedOwner.id !== item.id) {
    return WIRE_ID_REUSED_ERROR;
  }

  const duplicate = siblingItems.some(
    (entry) => entry !== item && entry.wireId === item.wireId && isValidWireId(entry.wireId),
  );
  if (duplicate) {
    return WIRE_ID_DUPLICATE_ERROR;
  }

  return null;
}

export function publishedItemRetiredMessage(id: string, wireId: number): string {
  return `item "${id}" (wireId ${wireId}) is missing from the new catalog; retiring items is not allowed`;
}

export function publishedItemWireChangedMessage(
  id: string,
  publishedWireId: number,
  draftWireId: number,
): string {
  return `item "${id}" was published with wireId ${publishedWireId} and cannot change to wireId ${draftWireId}`;
}

export function publishedItemStabilityErrors(
  draftItems: readonly ItemDefinition[],
  publishedItems: readonly ItemDefinition[],
): string[] {
  const byId = new Map(draftItems.map((item) => [item.id, item]));
  const errors: string[] = [];
  for (const published of publishedItems) {
    const draft = byId.get(published.id);
    if (!draft) {
      errors.push(publishedItemRetiredMessage(published.id, published.wireId));
      continue;
    }
    if (draft.wireId !== published.wireId) {
      errors.push(
        publishedItemWireChangedMessage(published.id, published.wireId, draft.wireId),
      );
    }
  }
  return errors;
}

export function isItemIdentityLocked(
  publishedItems: readonly ItemDefinition[],
  itemId: string,
  publishedItemsReady = true,
): boolean {
  return !publishedItemsReady || isPublishedItemId(publishedItems, itemId);
}
