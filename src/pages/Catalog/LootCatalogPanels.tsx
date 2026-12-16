import { CatalogSplitPane } from '../../components/catalog/CatalogSplitPane';
import { DropTableDetail } from '../../components/catalog/DropTableDetail';
import { DropTableEditor } from '../../components/catalog/DropTableEditor';
import { DropTableList } from '../../components/catalog/DropTableList';
import { MonsterDetail } from '../../components/catalog/MonsterDetail';
import { MonsterEditor } from '../../components/catalog/MonsterEditor';
import { MonsterList } from '../../components/catalog/MonsterList';
import { collectEntityIds, getIdValidationMessage } from '../../lib/catalogIds';
import { getEntityFieldErrors } from '../../lib/catalogValidation';
import type { DropTableDefinition, MonsterDefinition } from '../../types/catalog';
import { selectByIndexOrId } from './catalogPageUtils';
import {
  draftListProps,
  publishFieldErrors,
  publishFormError,
  type CatalogWorkspace,
} from './panelShared';

export function DropTableCatalogPanel({ workspace }: { workspace: CatalogWorkspace }) {
  const { draft, dropTableQuery, selectedIndex, selectedEntityId, currentVersion } = workspace;
  const tables = draft ? (draft.data as DropTableDefinition[]) : dropTableQuery.data?.data;
  const selected = selectByIndexOrId(tables, selectedIndex, selectedEntityId, (item) => item.id);
  const idError =
    draft && selected
      ? getIdValidationMessage(selected.id, collectEntityIds(tables ?? [], 'drop-table'))
      : null;
  const listProps = draftListProps(workspace);
  const publishedItemIds = workspace.latestPublishedItemsReady
    ? new Set(workspace.latestPublishedItems.map((item) => item.id))
    : undefined;

  if (draft && selected) {
    return (
      <CatalogSplitPane
        list={
          <DropTableList
            tables={tables}
            selectedTableId={selectedEntityId}
            onSelectTable={workspace.handleSelectEntity}
            isLoading={false}
            error={null}
            {...listProps}
          />
        }
        detail={
          <DropTableEditor
            tableData={selected}
            onUpdate={workspace.draftActions.handleUpdateDropTableEntity}
            idError={idError}
            fieldErrors={{
              ...getEntityFieldErrors(selected, 'drop-table', { publishedItemIds }),
              ...publishFieldErrors(workspace),
            }}
            formError={publishFormError(workspace)}
          />
        }
      />
    );
  }

  return (
    <CatalogSplitPane
      list={
        <DropTableList
          tables={tables}
          selectedTableId={selectedEntityId}
          selectedIndex={selectedIndex}
          onSelectTable={workspace.handleSelectEntity}
          isLoading={dropTableQuery.isPending && currentVersion !== null && !draft}
          error={draft ? null : dropTableQuery.error}
          {...listProps}
        />
      }
      detail={<DropTableDetail tableData={selected} />}
    />
  );
}

export function MonsterCatalogPanel({ workspace }: { workspace: CatalogWorkspace }) {
  const { draft, monsterQuery, selectedIndex, selectedEntityId, currentVersion } = workspace;
  const monsters = draft ? (draft.data as MonsterDefinition[]) : monsterQuery.data?.data;
  const selected = selectByIndexOrId(monsters, selectedIndex, selectedEntityId, (item) => item.id);
  const idError =
    draft && selected
      ? getIdValidationMessage(selected.id, collectEntityIds(monsters ?? [], 'monster'))
      : null;
  const listProps = draftListProps(workspace);
  const publishedDropTableIds = workspace.latestPublishedDropTablesReady
    ? new Set(workspace.latestPublishedDropTables.map((table) => table.id))
    : undefined;

  if (draft && selected) {
    return (
      <CatalogSplitPane
        list={
          <MonsterList
            monsters={monsters}
            selectedMonsterId={selectedEntityId}
            onSelectMonster={workspace.handleSelectEntity}
            isLoading={false}
            error={null}
            {...listProps}
          />
        }
        detail={
          <MonsterEditor
            monsterData={selected}
            onUpdate={workspace.draftActions.handleUpdateMonsterEntity}
            idError={idError}
            fieldErrors={{
              ...getEntityFieldErrors(selected, 'monster', { publishedDropTableIds }),
              ...publishFieldErrors(workspace),
            }}
            formError={publishFormError(workspace)}
          />
        }
      />
    );
  }

  return (
    <CatalogSplitPane
      list={
        <MonsterList
          monsters={monsters}
          selectedMonsterId={selectedEntityId}
          selectedIndex={selectedIndex}
          onSelectMonster={workspace.handleSelectEntity}
          isLoading={monsterQuery.isPending && currentVersion !== null && !draft}
          error={draft ? null : monsterQuery.error}
          {...listProps}
        />
      }
      detail={<MonsterDetail monsterData={selected} />}
    />
  );
}
