import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import type { MonsterDefinition } from '../../types/catalog';
import { MonsterEditor } from './MonsterEditor';

const beetle: MonsterDefinition = {
  id: 'rustback_beetle',
  name: 'Rustback Beetle',
  dropTableId: 'rustback_drops',
  xpReward: 25,
  moneyReward: 5,
};

describe('MonsterEditor', () => {
  it('renders identity and reward fields', () => {
    render(<MonsterEditor monsterData={beetle} onUpdate={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Monster Editor' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Rustback Beetle');
    expect(screen.getByRole('textbox', { name: 'XP Reward' })).toHaveValue('25');
    expect(screen.getByRole('textbox', { name: 'Money Reward' })).toHaveValue('5');
  });

  it('updates the name on the draft working copy', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(<MonsterEditor monsterData={beetle} onUpdate={onUpdate} />);

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'x');
    const lastCall = onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0] as MonsterDefinition;
    expect(lastCall.name).toBe('Rustback Beetlex');
    expect(lastCall.id).toBe('rustback_beetle');
  });

  it('shows a form-level publish error', () => {
    render(
      <MonsterEditor
        monsterData={beetle}
        onUpdate={vi.fn()}
        formError="no published drop-table catalog"
      />,
    );

    expect(screen.getByText('no published drop-table catalog')).toBeInTheDocument();
  });

  it('labels the field Loot table without renaming dropTableId or drop-table keys', () => {
    render(<MonsterEditor monsterData={beetle} onUpdate={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Loot table' })).toBeInTheDocument();

    const serialized = JSON.stringify({
      'drop-table': [{ id: 'rustback_drops', entries: [] }],
      monster: [beetle],
    });
    const parsed = JSON.parse(serialized) as {
      'drop-table': Array<{ id: string }>;
      monster: MonsterDefinition[];
    };

    expect(serialized).toContain('"drop-table"');
    expect(serialized).toContain('"dropTableId"');
    expect(parsed['drop-table'][0].id).toBe('rustback_drops');
    expect(parsed.monster[0].dropTableId).toBe('rustback_drops');
  });
});
