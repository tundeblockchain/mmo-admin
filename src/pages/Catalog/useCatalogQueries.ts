import {
  useClassCatalog,
  useCombatConstantsCatalog,
  useDropTableCatalog,
  useElementCatalog,
  useItemCatalog,
  useMonsterCatalog,
  useResonanceCatalog,
  useSkillCatalog,
  useStatusCatalog,
} from '../../hooks/useCatalogData';
import type { DraftStore } from '../../hooks/draftStore';
import { publishedVersionOrNull } from '../../lib/catalogVersions';
import type { CatalogType, DropTableDefinition, ItemDefinition } from '../../types/catalog';
import { catalogDataByType, latestCatalogReady, type VersionSelections } from './catalogPageUtils';

export function useCatalogQueries(
  drafts: DraftStore,
  versions: VersionSelections,
  latestByType: VersionSelections,
  versionsReady: boolean,
) {
  const classQuery = useClassCatalog(
    publishedVersionOrNull(drafts.class?.sourceVersion ?? versions.class),
  );
  const skillQuery = useSkillCatalog(
    publishedVersionOrNull(drafts.skill?.sourceVersion ?? versions.skill),
  );
  const statusQuery = useStatusCatalog(
    publishedVersionOrNull(drafts.status?.sourceVersion ?? versions.status),
  );
  const elementQuery = useElementCatalog(
    publishedVersionOrNull(drafts.element?.sourceVersion ?? versions.element),
  );
  const resonanceQuery = useResonanceCatalog(
    publishedVersionOrNull(drafts.resonance?.sourceVersion ?? versions.resonance),
  );
  const combatConstantsQuery = useCombatConstantsCatalog(
    publishedVersionOrNull(
      drafts['combat-constants']?.sourceVersion ?? versions['combat-constants'],
    ),
  );
  const itemQuery = useItemCatalog(
    publishedVersionOrNull(drafts.item?.sourceVersion ?? versions.item),
  );
  const dropTableQuery = useDropTableCatalog(
    publishedVersionOrNull(drafts['drop-table']?.sourceVersion ?? versions['drop-table']),
  );
  const monsterQuery = useMonsterCatalog(
    publishedVersionOrNull(drafts.monster?.sourceVersion ?? versions.monster),
  );
  const latestItemQuery = useItemCatalog(publishedVersionOrNull(latestByType.item));
  const latestDropTableQuery = useDropTableCatalog(
    publishedVersionOrNull(latestByType['drop-table']),
  );

  const catalogQueryData = {
    class: classQuery.data?.data,
    skill: skillQuery.data?.data,
    status: statusQuery.data?.data,
    element: elementQuery.data?.data,
    resonance: resonanceQuery.data?.data,
    'combat-constants': combatConstantsQuery.data?.data,
    item: itemQuery.data?.data,
    'drop-table': dropTableQuery.data?.data,
    monster: monsterQuery.data?.data,
  };

  return {
    classQuery,
    skillQuery,
    statusQuery,
    elementQuery,
    resonanceQuery,
    combatConstantsQuery,
    itemQuery,
    dropTableQuery,
    monsterQuery,
    catalogQueryData,
    originalDataFor: (type: CatalogType) => catalogDataByType(type, catalogQueryData),
    latestPublishedItems: (latestItemQuery.data?.data ?? []) as ItemDefinition[],
    latestPublishedDropTables: (latestDropTableQuery.data?.data ?? []) as DropTableDefinition[],
    latestPublishedItemsReady: latestCatalogReady(
      versionsReady,
      latestByType.item,
      latestItemQuery.isSuccess,
    ),
    latestPublishedDropTablesReady: latestCatalogReady(
      versionsReady,
      latestByType['drop-table'],
      latestDropTableQuery.isSuccess,
    ),
  };
}
