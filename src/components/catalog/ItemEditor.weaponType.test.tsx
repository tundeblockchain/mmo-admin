import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultItem } from '../../lib/catalogDefaults';
import type { ItemDefinition } from '../../types/catalog';
import { render, screen, userEvent } from '../../test/test-utils';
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

function mountEditableItem(initial: ItemDefinition) {
  const onUpdate = vi.fn();

  function Harness() {
    const [data, setData] = useState(initial);
    return (
      <ItemEditor
        itemData={data}
        onUpdate={(updated) => {
          setData(updated);
          onUpdate(updated);
        }}
      />
    );
  }

  render(<Harness />);
  return { onUpdate };
}

describe('ItemEditor weaponType', () => {
  it('shows None when weaponType is omitted', () => {
    render(<ItemEditor itemData={ironShard} onUpdate={vi.fn()} />);
    expect(screen.getByRole('combobox', { name: 'Weapon Type' })).toHaveTextContent('None');
  });

  it('writes 1h and omits the key when None is selected', async () => {
    const user = userEvent.setup();
    const { onUpdate } = mountEditableItem(ironShard);

    await user.click(screen.getByRole('combobox', { name: 'Weapon Type' }));
    await user.click(await screen.findByRole('option', { name: 'One-handed' }));
    expect(onUpdate.mock.calls.at(-1)?.[0].weaponType).toBe('1h');

    await user.click(screen.getByRole('combobox', { name: 'Weapon Type' }));
    await user.click(await screen.findByRole('option', { name: 'None' }));
    expect(onUpdate.mock.calls.at(-1)?.[0].weaponType).toBeUndefined();
  });
});
