import { CATALOG_TYPES } from '../../lib/draftKeys';
import { resolvePublishedVersion } from '../../lib/catalogVersions';
import type {
  CatalogEntityData,
  CatalogType,
  CatalogVersionSummary,
  LatestVersions,
} from '../../types/catalog';

export function selectByIndexOrId<T>(
  items: T[] | undefined,
  selectedIndex: number | null,
  selectedId: string | null,
  getId: (item: T) => string,
): T | null {
  if (!items) {
    return null;
  }
  if (selectedIndex !== null) {
    return items[selectedIndex] ?? null;
  }
  return items.find((item) => getId(item) === selectedId) ?? null;
}

export type VersionSelections = Record<CatalogType, number | null>;

export interface PendingDelete {
  index: number;
  entityId: string;
  displayName: string;
  kindLabel: string;
}

export function catalogDataByType(
  type: CatalogType,
  data: Record<CatalogType, CatalogEntityData | undefined>,
): CatalogEntityData | undefined {
  return data[type];
}

export function emptyVersionSelections(): VersionSelections {
  const resolved = {} as VersionSelections;
  for (const catalogType of CATALOG_TYPES) {
    resolved[catalogType] = null;
  }
  return resolved;
}

export function latestVersionsByType(
  latest: Partial<Record<CatalogType, number>> | undefined,
): VersionSelections {
  const resolved = emptyVersionSelections();
  for (const catalogType of CATALOG_TYPES) {
    resolved[catalogType] = latest?.[catalogType] ?? null;
  }
  return resolved;
}

export function resolveVersionSelections(
  overrides: VersionSelections,
  versions: CatalogVersionSummary[],
  latest: LatestVersions | undefined,
): VersionSelections {
  const resolved = emptyVersionSelections();
  for (const catalogType of CATALOG_TYPES) {
    resolved[catalogType] = resolvePublishedVersion(
      overrides[catalogType],
      versions,
      latest,
      catalogType,
    );
  }
  return resolved;
}
