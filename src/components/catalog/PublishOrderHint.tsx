import { Alert } from '@mui/material';
import { LOOT_PUBLISH_ORDER_HINT } from '../../lib/catalogSchema';
import type { CatalogType } from '../../types/catalog';

const LOOT_TYPES: readonly CatalogType[] = ['item', 'drop-table', 'monster'];

export function isLootCatalogType(catalogType: CatalogType): boolean {
  return LOOT_TYPES.includes(catalogType);
}

export function PublishOrderHint({ catalogType }: { catalogType: CatalogType }) {
  if (!isLootCatalogType(catalogType)) {
    return null;
  }

  return (
    <Alert severity="info" sx={{ mb: 2 }}>
      {LOOT_PUBLISH_ORDER_HINT}
    </Alert>
  );
}
