import { Chip } from '@mui/material';
import type { ItemDefinition } from '../../types/catalog';
import { CatalogEntityList } from './CatalogEntityList';

interface ItemListProps {
  items: ItemDefinition[] | undefined;
  selectedItemId: string | null;
  selectedIndex?: number | null;
  onSelectItem: (itemId: string, index: number) => void;
  isLoading: boolean;
  error: Error | null;
  isDraft?: boolean;
  onAdd?: () => void;
  onRequestDelete?: (itemId: string, index: number, displayName: string) => void;
  publishedItemIds?: ReadonlySet<string>;
  publishedItemsReady?: boolean;
}

export function ItemList({
  items,
  selectedItemId,
  selectedIndex = null,
  onSelectItem,
  isLoading,
  error,
  isDraft = false,
  onAdd,
  onRequestDelete,
  publishedItemIds,
  publishedItemsReady = true,
}: ItemListProps) {
  return (
    <CatalogEntityList
      items={items}
      selectedId={selectedItemId}
      selectedIndex={selectedIndex}
      getId={(item) => item.id}
      getDisplayName={(item) => item.name}
      untitledLabel="item"
      entityLabel="Item"
      emptyNoun="items"
      onSelect={onSelectItem}
      isLoading={isLoading}
      error={error}
      isDraft={isDraft}
      onAdd={onAdd}
      onRequestDelete={onRequestDelete}
      canDelete={(item) => publishedItemsReady && !publishedItemIds?.has(item.id)}
      deleteDisabledLabel="Published items cannot be removed"
      renderSecondary={(item) => (
        <Chip label={item.rarity} size="small" sx={{ mt: 0.5, textTransform: 'capitalize' }} />
      )}
      renderMeta={(item) => (
        <Chip label={`wire ${item.wireId}`} size="small" variant="outlined" sx={{ ml: 1 }} />
      )}
    />
  );
}
