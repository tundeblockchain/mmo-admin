import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DISPLACEMENT_DISTANCE_ERROR } from '../../lib/catalogSchema';
import { createDefaultSkill } from '../../lib/catalogDefaults';
import type { FieldErrors } from '../../lib/catalogValidation';
import type { SkillDefinition } from '../../types/catalog';
import { render, screen, userEvent } from '../../test/test-utils';
import { SkillEditor } from './SkillEditor';

const overrun: SkillDefinition = {
  ...createDefaultSkill(),
  skillId: 'vanguard_overrun',
  classId: 'vanguard',
  displayName: 'Overrun',
};

function mountEditableSkill(initial: SkillDefinition, fieldErrors?: FieldErrors) {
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
        fieldErrors={fieldErrors}
      />
    );
  }

  render(<Harness />);
  return { onUpdate };
}

describe('SkillEditor weapon variants', () => {
  it('omits weaponVariants until a card is enabled and filled', async () => {
    const user = userEvent.setup({ delay: null });
    const { onUpdate } = mountEditableSkill(overrun);

    await user.click(screen.getByRole('button', { name: 'Weapon variants' }));
    await user.click(screen.getByRole('checkbox', { name: 'Enable one-handed variant' }));

    expect(onUpdate.mock.calls.at(-1)?.[0].weaponVariants).toEqual({ '1h': {} });

    await user.click(screen.getByRole('textbox', { name: 'Animation Key' }));
    await user.paste('vanguard_overrun_1h');
    expect(onUpdate.mock.calls.at(-1)?.[0].weaponVariants?.['1h']?.animationKey).toBe(
      'vanguard_overrun_1h',
    );

    const multiplier = screen.getByRole('textbox', { name: 'Damage Multiplier' });
    await user.type(multiplier, '1.25');
    expect(onUpdate.mock.calls.some((call) => call[0].weaponVariants?.['1h']?.damageMultiplier === 1.25)).toBe(
      false,
    );
    await user.tab();
    expect(onUpdate.mock.calls.at(-1)?.[0].weaponVariants?.['1h']?.damageMultiplier).toBe(1.25);

    const castMs = screen.getByRole('textbox', { name: 'Cast (ms)' });
    await user.type(castMs, '100');
    await user.tab();
    expect(onUpdate.mock.calls.at(-1)?.[0].weaponVariants?.['1h']?.timing).toEqual({ castMs: 100 });
  });

  it('removes weaponVariants when both cards are disabled', async () => {
    const user = userEvent.setup();
    const { onUpdate } = mountEditableSkill({
      ...overrun,
      weaponVariants: { '2h': { animationKey: 'vanguard_overrun_2h' } },
    });

    await user.click(screen.getByRole('button', { name: 'Weapon variants' }));
    await user.click(screen.getByRole('checkbox', { name: 'Enable two-handed variant' }));
    expect(onUpdate.mock.calls.at(-1)?.[0].weaponVariants).toBeUndefined();
  });

  it('shows displacement range errors next to the field', async () => {
    const user = userEvent.setup();
    mountEditableSkill(
      {
        ...overrun,
        weaponVariants: {
          '1h': { displacement: { kind: 'dash', maxDistance: 40, durationMs: 600 } },
        },
      },
      { 'weaponVariants.1h.displacement.maxDistance': DISPLACEMENT_DISTANCE_ERROR },
    );

    await user.click(screen.getByRole('button', { name: 'Weapon variants' }));
    expect(screen.getByRole('textbox', { name: 'Max Distance' })).toHaveAccessibleDescription(
      DISPLACEMENT_DISTANCE_ERROR,
    );
  });
});
