import { ApiError } from './errors';
import type { FieldErrors } from './validation/fieldRules';

const INDEXED_PREFIX = /^(item|drop-table|monster)\[(\d+)\](?:\.(\S+))?/;
const ENTRY_FIELD = /^entries\[(\d+)\]\.([A-Za-z][A-Za-z0-9]*)/;
const QUOTED_ITEM_ID = /item "([^"]+)"/g;

export interface ParsedCatalogPublishError {
  catalogType?: 'item' | 'drop-table' | 'monster';
  entityIndex?: number;
  itemIds?: string[];
  fieldPath?: string;
  formMessage: string;
}

export function isLootCatalogPublishError(message: string): boolean {
  return (
    INDEXED_PREFIX.test(message) ||
    message.includes('wireId') ||
    message.includes('itemId') ||
    message.includes('dropTableId') ||
    message.includes('latest published') ||
    message.includes('retiring items is not allowed') ||
    message.includes('no published item catalog') ||
    message.includes('no published drop-table catalog')
  );
}

function fieldPathFromRest(rest: string | undefined): string | undefined {
  if (!rest) {
    return undefined;
  }
  const entry = rest.match(ENTRY_FIELD);
  if (entry) {
    return `entries.${entry[1]}.${entry[2]}`;
  }
  const identifier = rest.match(/^([A-Za-z][A-Za-z0-9]*)/);
  return identifier?.[1];
}

export function parseCatalogPublishError(message: string): ParsedCatalogPublishError {
  const indexed = message.match(INDEXED_PREFIX);
  if (indexed) {
    return {
      catalogType: indexed[1] as ParsedCatalogPublishError['catalogType'],
      entityIndex: Number(indexed[2]),
      fieldPath: fieldPathFromRest(indexed[3]),
      formMessage: message,
    };
  }

  const itemIds = [...message.matchAll(QUOTED_ITEM_ID)].map((match) => match[1]);
  if (itemIds.length > 0 && message.includes('wireId')) {
    return { catalogType: 'item', itemIds, fieldPath: 'wireId', formMessage: message };
  }

  return { formMessage: message };
}

function matchesSelectedEntity(
  parsed: ParsedCatalogPublishError,
  selectedIndex: number | null,
  selectedId: string | null,
): boolean {
  const matchesIndex = parsed.entityIndex !== undefined && parsed.entityIndex === selectedIndex;
  const matchesId = selectedId !== null && parsed.itemIds?.includes(selectedId) === true;
  return matchesIndex || matchesId;
}

export function fieldErrorsFromPublishError(
  error: Error | null,
  selectedIndex: number | null,
  selectedId: string | null,
): FieldErrors {
  if (!(error instanceof ApiError) || error.status !== 400) {
    return {};
  }

  const parsed = parseCatalogPublishError(error.message);
  if (!parsed.fieldPath || !matchesSelectedEntity(parsed, selectedIndex, selectedId)) {
    return {};
  }

  return { [parsed.fieldPath]: parsed.formMessage };
}

export function formErrorFromPublishError(
  error: Error | null,
  selectedIndex: number | null = null,
  selectedId: string | null = null,
): string | null {
  if (!(error instanceof ApiError) || error.status !== 400) {
    return null;
  }
  if (!isLootCatalogPublishError(error.message)) {
    return null;
  }

  const parsed = parseCatalogPublishError(error.message);
  const targetsEntity = parsed.entityIndex !== undefined || (parsed.itemIds?.length ?? 0) > 0;
  if (targetsEntity && !matchesSelectedEntity(parsed, selectedIndex, selectedId)) {
    return null;
  }
  if (parsed.fieldPath && matchesSelectedEntity(parsed, selectedIndex, selectedId)) {
    return null;
  }

  return parsed.formMessage;
}
