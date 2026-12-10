import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultSkill } from '../../lib/catalogDefaults';
import { render, screen, userEvent } from '../../test/test-utils';
import { mockSkillCatalog } from '../../test/mocks/catalog-class-skill-fixtures';
import type { SkillDefinition } from '../../types/catalog';
import { SkillEditor } from './SkillEditor';

const publishedSkill = mockSkillCatalog.data[0];

function mountEditableSkill(initial: SkillDefinition) {
  const onUpdate = vi.fn();

  function Harness() {
    const [data, setData] = useState(initial);
    return (
      <SkillEditor
        skillData={data}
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

describe('SkillEditor effect field', () => {
  it('defaults a new skill to damage', () => {
    render(<SkillEditor skillData={createDefaultSkill()} onUpdate={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Effect' })).toHaveTextContent('damage');
  });

  it('shows damage when a loaded skill has no effect field', () => {
    expect(publishedSkill.effect).toBeUndefined();
    render(<SkillEditor skillData={publishedSkill} onUpdate={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Effect' })).toHaveTextContent('damage');
  });

  it('writes heal onto the skill when heal is selected', async () => {
    const user = userEvent.setup();
    const { onUpdate } = mountEditableSkill(publishedSkill);

    await user.click(screen.getByRole('combobox', { name: 'Effect' }));
    await user.click(await screen.findByRole('option', { name: 'heal' }));

    const lastCall = onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0] as SkillDefinition;
    expect(lastCall.effect).toBe('heal');
    expect(screen.getByRole('combobox', { name: 'Effect' })).toHaveTextContent('heal');
  });
});
