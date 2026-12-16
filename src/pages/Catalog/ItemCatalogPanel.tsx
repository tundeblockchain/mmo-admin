import { CatalogSplitPane } from '../../components/catalog/CatalogSplitPane';
import { ItemDetail } from '../../components/catalog/ItemDetail';
import { ItemEditor } from '../../components/catalog/ItemEditor';
import { ItemList } from '../../components/catalog/ItemList';
import { collectEntityIds, getIdValidationMessage } from '../../lib/catalogIds';
import { PUBLISHED_ITEMS_LOADING_ERROR } from '../../lib/catalogSchema';
import { getEntityFieldErrors } from '../../lib/catalogValidation';
import { publishedItemStabilityErrors } from '../../lib/itemWireId';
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
  const publishedItemsReady = workspace.latestPublishedItemsReady;
  const publishedItemIds = publishedItemsReady
    ? new Set(publishedItems.map((item) => item.id))
    : undefined;
  const stabilityError = !publishedItemsReady
    ? PUBLISHED_ITEMS_LOADING_ERROR
    : publishedItemStabilityErrors(items ?? [], publishedItems)[0];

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
            publishedItemsReady={publishedItemsReady}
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
                publishedItems: publishedItemsReady ? publishedItems : undefined,
              }),
              ...publishFieldErrors(workspace),
            }}
            siblingItems={items}
            publishedItems={publishedItems}
            publishedItemsReady={publishedItemsReady}
            formError={stabilityError ?? publishFormError(workspace)}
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
