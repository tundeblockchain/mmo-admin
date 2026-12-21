import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import type { DropTableDefinition } from '../../types/catalog';
import { DropTableEditor } from './DropTableEditor';

const table: DropTableDefinition = {
  id: 'rustback_drops',
  entries: [{ itemId: 'iron_shard', chance: 0.8, minQuantity: 1, maxQuantity: 3 }],
};

describe('DropTableEditor', () => {
  it('renders entries with percent chance and adds a new row', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(<DropTableEditor tableData={table} onUpdate={onUpdate} />);

    expect(screen.getByRole('heading', { name: 'Loot Table Editor' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Loot Table ID' })).toHaveValue('rustback_drops');
    expect(screen.getByRole('textbox', { name: 'Chance (%)' })).toHaveValue('80');

    await user.click(screen.getByRole('button', { name: /add entry/i }));
    expect(onUpdate).toHaveBeenCalledWith({
      ...table,
      entries: [...table.entries, { itemId: '', chance: 1, minQuantity: 1, maxQuantity: 1 }],
    });
  });

  it('shows entry field errors', () => {
    render(
      <DropTableEditor
        tableData={table}
        onUpdate={vi.fn()}
        fieldErrors={{ 'entries.0.chance': 'Must be between 0 and 1' }}
      />,
    );

    expect(screen.getByText('Must be between 0 and 1')).toBeInTheDocument();
  });
});
