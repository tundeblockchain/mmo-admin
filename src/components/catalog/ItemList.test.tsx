import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import { mockItemCatalog } from '../../test/mocks/catalog-fixtures';
import { PUBLISHED_ITEM_DELETE_MESSAGE } from '../../lib/catalogSchema';
import { ItemList } from './ItemList';

describe('ItemList', () => {
  it('disables delete for items that exist in the latest published catalog', async () => {
    const user = userEvent.setup();
    const onRequestDelete = vi.fn();
    const publishedIds = new Set(mockItemCatalog.data.map((item) => item.id));

    render(
      <ItemList
        items={[
          ...mockItemCatalog.data,
          {
            id: 'draft_only',
            wireId: 3,
            name: 'Draft Only',
            iconRef: 'x.png',
            stackSize: 1,
            rarity: 'common',
          },
        ]}
        selectedItemId="iron_shard"
        onSelectItem={vi.fn()}
        isLoading={false}
        error={null}
        isDraft
        onAdd={vi.fn()}
        onRequestDelete={onRequestDelete}
        publishedItemIds={publishedIds}
      />,
    );

    const publishedDeletes = screen.getAllByRole('button', { name: PUBLISHED_ITEM_DELETE_MESSAGE });
    expect(publishedDeletes).toHaveLength(2);
    expect(publishedDeletes[0]).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /delete draft only/i }));
    expect(onRequestDelete).toHaveBeenCalledWith('draft_only', 2, 'Draft Only');
  });

  it('keeps every delete disabled until published items have loaded', () => {
    render(
      <ItemList
        items={mockItemCatalog.data}
        selectedItemId="iron_shard"
        onSelectItem={vi.fn()}
        isLoading={false}
        error={null}
        isDraft
        onAdd={vi.fn()}
        onRequestDelete={vi.fn()}
        publishedItemsReady={false}
      />,
    );

    const deletes = screen.getAllByRole('button', { name: PUBLISHED_ITEM_DELETE_MESSAGE });
    expect(deletes.length).toBeGreaterThan(0);
    deletes.forEach((button) => expect(button).toBeDisabled());
  });
});
