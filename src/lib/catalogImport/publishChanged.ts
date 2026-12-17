import { EMPTY_LIST_PUBLISH_MESSAGE, PUBLISHED_ITEMS_LOADING_ERROR } from '../catalogSchema';
import { CATALOG_TYPES } from '../draftKeys';
import { draftHasValidationErrors } from '../catalogValidation';
import { publishedItemStabilityErrors } from '../itemWireId';
import {
  ADMIN_ACCESS_REQUIRED_MESSAGE,
  isAdminForbiddenStatus,
} from '../errors';
import type {
  CatalogEntityData,
  CatalogType,
  ItemDefinition,
  PublishCatalogRequest,
  PublishedCatalogResponse,
} from '../../types/catalog';
import type { PublishableDraft, PublishTypeResult } from './types';

export interface PublishChangedContext {
  publishedItems?: readonly ItemDefinition[];
  publishedItemsReady?: boolean;
}

export function isEmptyListPublish(catalogType: CatalogType, data: CatalogEntityData): boolean {
  return catalogType !== 'combat-constants' && Array.isArray(data) && data.length === 0;
}

export async function publishChangedCatalogs(
  items: PublishableDraft[],
  publish: (
    catalogType: CatalogType,
    request: PublishCatalogRequest,
  ) => Promise<PublishedCatalogResponse>,
  context: PublishChangedContext = {},
): Promise<PublishTypeResult[]> {
  const results: PublishTypeResult[] = [];

  for (const item of items) {
    if (isEmptyListPublish(item.catalogType, item.data)) {
      results.push({
        catalogType: item.catalogType,
        status: 'skipped',
        message: EMPTY_LIST_PUBLISH_MESSAGE,
      });
      continue;
    }

    const itemBlock = itemCatalogPublishMessage(item, context);
    if (itemBlock) {
      results.push({
        catalogType: item.catalogType,
        status: 'failed',
        message: itemBlock,
      });
      continue;
    }

    try {
      const published = await publish(item.catalogType, {
        data: item.data,
        releaseNotes: item.releaseNotes,
      });
      results.push({
        catalogType: item.catalogType,
        status: 'published',
        version: published.version,
      });
    } catch (error) {
      results.push({
        catalogType: item.catalogType,
        status: 'failed',
        message: isAdminForbiddenStatus(error)
          ? ADMIN_ACCESS_REQUIRED_MESSAGE
          : error instanceof Error
            ? error.message
            : 'Publish failed',
      });
    }
  }

  return results;
}

export function dirtyDraftsToPublish(
  drafts: Partial<Record<CatalogType, { isDirty: boolean; data: CatalogEntityData } | null>>,
): PublishableDraft[] {
  const items: PublishableDraft[] = [];
  for (const catalogType of CATALOG_TYPES) {
    const draft = drafts[catalogType];
    if (draft?.isDirty) {
      items.push({ catalogType, data: draft.data });
    }
  }
  return items;
}

function itemCatalogPublishMessage(
  item: PublishableDraft,
  context: PublishChangedContext,
): string | null {
  if (item.catalogType !== 'item') {
    return null;
  }
  if (context.publishedItemsReady === false) {
    return PUBLISHED_ITEMS_LOADING_ERROR;
  }
  const items = item.data as ItemDefinition[];
  const published = context.publishedItems ?? [];
  const stability = publishedItemStabilityErrors(items, published);
  if (stability.length > 0) {
    return stability[0];
  }
  if (
    draftHasValidationErrors(items, 'item', {
      siblingItems: items,
      publishedItems: published,
      publishedItemsReady: true,
    })
  ) {
    return 'Item draft has validation errors.';
  }
  return null;
}
