import { Chip } from '@mui/material';
import type { MonsterDefinition } from '../../types/catalog';
import { CatalogEntityList } from './CatalogEntityList';

interface MonsterListProps {
  monsters: MonsterDefinition[] | undefined;
  selectedMonsterId: string | null;
  selectedIndex?: number | null;
  onSelectMonster: (monsterId: string, index: number) => void;
  isLoading: boolean;
  error: Error | null;
  isDraft?: boolean;
  onAdd?: () => void;
  onRequestDelete?: (monsterId: string, index: number, displayName: string) => void;
}

export function MonsterList({
  monsters,
  selectedMonsterId,
  selectedIndex = null,
  onSelectMonster,
  isLoading,
  error,
  isDraft = false,
  onAdd,
  onRequestDelete,
}: MonsterListProps) {
  return (
    <CatalogEntityList
      items={monsters}
      selectedId={selectedMonsterId}
      selectedIndex={selectedIndex}
      getId={(item) => item.id}
      getDisplayName={(item) => item.name}
      untitledLabel="monster"
      entityLabel="Monster"
      emptyNoun="monsters"
      onSelect={onSelectMonster}
      isLoading={isLoading}
      error={error}
      isDraft={isDraft}
      onAdd={onAdd}
      onRequestDelete={onRequestDelete}
      renderSecondary={(monster) => (
        <Chip label={monster.dropTableId || 'no loot table'} size="small" sx={{ mt: 0.5 }} />
      )}
    />
  );
}
