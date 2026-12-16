import { CatalogSplitPane } from '../../components/catalog/CatalogSplitPane';
import { ItemDetail } from '../../components/catalog/ItemDetail';
import { ItemEditor } from '../../components/catalog/ItemEditor';
import { ItemList } from '../../components/catalog/ItemList';
import { collectEntityIds, getIdValidationMessage } from '../../lib/catalogIds';
import { getEntityFieldErrors } from '../../lib/catalogValidation';
import type { ItemDefinition } from '../../types/catalog';
import { selectByIndexOrId } from './catalogPageUtils';
import {
  draftListProps,
  publishFieldErrors,
  publishFormError,
  type CatalogWorkspace,
} from './panelShared';

export function ItemCatalogPanel({ workspace }: { workspace: CatalogWorkspace }) {
  const { draft, itemQuery, selectedIndex, selectedEntityId, currentVersion } = workspace;
  const items = draft ? (draft.data as ItemDefinition[]) : itemQuery.data?.data;
  const selected = selectByIndexOrId(items, selectedIndex, selectedEntityId, (item) => item.id);
  const idError =
    draft && selected
      ? getIdValidationMessage(selected.id, collectEntityIds(items ?? [], 'item'))
      : null;
  const listProps = draftListProps(workspace);
  const publishedItems = workspace.latestPublishedItems;
  const publishedItemIds = new Set(publishedItems.map((item) => item.id));

  if (draft && selected) {
    return (
      <CatalogSplitPane
        list={
          <ItemList
            items={items}
            selectedItemId={selectedEntityId}
            onSelectItem={workspace.handleSelectEntity}
            isLoading={false}
            error={null}
            publishedItemIds={publishedItemIds}
            {...listProps}
          />
        }
        detail={
          <ItemEditor
            itemData={selected}
            onUpdate={workspace.draftActions.handleUpdateItemEntity}
            idError={idError}
            fieldErrors={{
              ...getEntityFieldErrors(selected, 'item', {
                siblingItems: items,
                publishedItems,
              }),
              ...publishFieldErrors(workspace),
            }}
            siblingItems={items}
            publishedItems={publishedItems}
            formError={publishFormError(workspace)}
          />
        }
      />
    );
  }

  return (
    <CatalogSplitPane
      list={
        <ItemList
          items={items}
          selectedItemId={selectedEntityId}
          selectedIndex={selectedIndex}
          onSelectItem={workspace.handleSelectEntity}
          isLoading={itemQuery.isPending && currentVersion !== null && !draft}
          error={draft ? null : itemQuery.error}
          {...listProps}
        />
      }
      detail={<ItemDetail itemData={selected} />}
    />
  );
}
