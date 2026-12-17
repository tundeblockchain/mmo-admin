import { Chip } from '@mui/material';
import type { DropTableDefinition } from '../../types/catalog';
import { CatalogEntityList } from './CatalogEntityList';

interface DropTableListProps {
  tables: DropTableDefinition[] | undefined;
  selectedTableId: string | null;
  selectedIndex?: number | null;
  onSelectTable: (tableId: string, index: number) => void;
  isLoading: boolean;
  error: Error | null;
  isDraft?: boolean;
  onAdd?: () => void;
  onRequestDelete?: (tableId: string, index: number, displayName: string) => void;
}

export function DropTableList({
  tables,
  selectedTableId,
  selectedIndex = null,
  onSelectTable,
  isLoading,
  error,
  isDraft = false,
  onAdd,
  onRequestDelete,
}: DropTableListProps) {
  return (
    <CatalogEntityList
      items={tables}
      selectedId={selectedTableId}
      selectedIndex={selectedIndex}
      getId={(item) => item.id}
      getDisplayName={(item) => item.id}
      untitledLabel="drop table"
      entityLabel="Drop Table"
      emptyNoun="drop tables"
      onSelect={onSelectTable}
      isLoading={isLoading}
      error={error}
      isDraft={isDraft}
      onAdd={onAdd}
      onRequestDelete={onRequestDelete}
      renderSecondary={(table) => (
        <Chip
          label={`${table.entries.length} ${table.entries.length === 1 ? 'entry' : 'entries'}`}
          size="small"
          sx={{ mt: 0.5 }}
        />
      )}
    />
  );
}
