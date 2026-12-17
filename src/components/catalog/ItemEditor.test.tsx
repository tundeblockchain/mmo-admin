import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import { createDefaultItem } from '../../lib/catalogDefaults';
import { WIRE_ID_LOCKED_ERROR } from '../../lib/catalogSchema';
import type { ItemDefinition } from '../../types/catalog';
import { ItemEditor } from './ItemEditor';

const ironShard: ItemDefinition = {
  ...createDefaultItem(),
  id: 'iron_shard',
  wireId: 1,
  name: 'Iron Shard',
  iconRef: 'icons/items/iron_shard.png',
  stackSize: 99,
  rarity: 'common',
};

describe('ItemEditor', () => {
  it('locks item id and wireId for items already in the latest published version', () => {
    render(
      <ItemEditor
        itemData={ironShard}
        onUpdate={vi.fn()}
        publishedItems={[ironShard]}
        siblingItems={[ironShard]}
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Item ID' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Wire ID' })).toBeDisabled();
    expect(screen.getByText('Published item ID cannot be changed.')).toBeInTheDocument();
    expect(screen.getByText('Published wireId cannot be changed.')).toBeInTheDocument();
  });

  it('does not rename a published item id through the identity field', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(
      <ItemEditor
        itemData={ironShard}
        onUpdate={onUpdate}
        publishedItems={[ironShard]}
        siblingItems={[ironShard]}
      />,
    );

    await user.click(screen.getByRole('textbox', { name: 'Item ID' }));
    await user.keyboard('2');
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('suggests the next free wire id for a new item', () => {
    const draftItem: ItemDefinition = { ...createDefaultItem(3), id: 'new_item', name: 'New Item' };
    render(
      <ItemEditor
        itemData={draftItem}
        onUpdate={vi.fn()}
        publishedItems={[ironShard]}
        siblingItems={[ironShard, draftItem]}
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Item ID' })).toBeEnabled();
    expect(screen.getByRole('textbox', { name: 'Wire ID' })).toBeEnabled();
    expect(screen.getByText(/Suggested next free: 4/)).toBeInTheDocument();
  });

  it('shows mapped field and form-level publish errors', () => {
    render(
      <ItemEditor
        itemData={ironShard}
        onUpdate={vi.fn()}
        fieldErrors={{ wireId: WIRE_ID_LOCKED_ERROR }}
        formError="no published item catalog"
      />,
    );

    expect(screen.getByText(WIRE_ID_LOCKED_ERROR)).toBeInTheDocument();
    expect(screen.getByText('no published item catalog')).toBeInTheDocument();
  });

  it('updates name through the identity field', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(<ItemEditor itemData={ironShard} onUpdate={onUpdate} />);

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'x');
    const lastCall = onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0] as ItemDefinition;
    expect(lastCall.name).toBe('Iron Shardx');
    expect(lastCall.id).toBe('iron_shard');
  });
});
