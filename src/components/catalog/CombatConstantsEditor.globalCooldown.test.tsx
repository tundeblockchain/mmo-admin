import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MIN_0_NUMBER_ERROR } from '../../lib/catalogSchema';
import { createDefaultCombatConstants } from '../../lib/catalogDefaults';
import { GLOBAL_COOLDOWN_HELPER_TEXT } from '../../lib/timingGlobalCooldown';
import { getCombatConstantsFieldErrors } from '../../lib/catalogValidation';
import type { CombatConstantsData } from '../../types/catalog';
import { render, screen, userEvent } from '../../test/test-utils';
import { CombatConstantsEditor } from './CombatConstantsEditor';

function mountEditor(initial: CombatConstantsData) {
  const onUpdate = vi.fn();

  function Harness() {
    const [data, setData] = useState(initial);
    return (
      <CombatConstantsEditor
        data={data}
        onUpdate={(updated) => {
          setData(updated);
          onUpdate(updated);
        }}
        fieldErrors={getCombatConstantsFieldErrors(data)}
      />
    );
  }

  render(<Harness />);
  return { onUpdate };
}

async function openGlobalCooldown(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /^timing$/i }));
  return screen.getByRole('textbox', { name: 'Global Cooldown' });
}

describe('CombatConstantsEditor timing.globalCooldown', () => {
  it('shows every timing field label', async () => {
    const user = userEvent.setup();
    mountEditor({
      ...createDefaultCombatConstants(),
      timing: {
        globalCooldown: 0.75,
        outOfCombatHpRegen: 0.05,
        outOfCombatResourceRegen: 0.1,
        combatDropoffSeconds: 10,
      },
    });

    await user.click(screen.getByRole('button', { name: /^timing$/i }));
    expect(screen.getByRole('textbox', { name: 'Global Cooldown' })).toBeVisible();
    expect(screen.getByRole('spinbutton', { name: 'Out-of-Combat HP Regen (%)' })).toBeVisible();
    expect(screen.getByRole('spinbutton', { name: 'Out-of-Combat Resource Regen (%)' })).toBeVisible();
    expect(screen.getByRole('spinbutton', { name: 'Combat Dropoff (seconds)' })).toBeVisible();
  });

  it('loads a seeded 0.75 value as seconds without percent conversion', async () => {
    const user = userEvent.setup();
    mountEditor({
      ...createDefaultCombatConstants(),
      timing: { globalCooldown: 0.75 },
    });

    const field = await openGlobalCooldown(user);
    expect(field).toHaveValue('0.75');
    expect(field).toHaveAccessibleDescription(GLOBAL_COOLDOWN_HELPER_TEXT);
  });

  it('omits the field when the input is cleared', async () => {
    const user = userEvent.setup();
    const { onUpdate } = mountEditor({
      ...createDefaultCombatConstants(),
      timing: { globalCooldown: 0.75, combatDropoffSeconds: 10 },
    });

    const field = await openGlobalCooldown(user);
    await user.clear(field);
    await user.tab();

    const lastCall = onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0] as CombatConstantsData;
    expect(lastCall.timing).toEqual({ combatDropoffSeconds: 10 });
    expect(JSON.parse(JSON.stringify(lastCall)).timing).toEqual({ combatDropoffSeconds: 10 });
  });

  it('accepts 0 and decimal input without fighting keystrokes', async () => {
    const user = userEvent.setup();
    const { onUpdate } = mountEditor(createDefaultCombatConstants());

    const field = await openGlobalCooldown(user);
    await user.type(field, '0.5');
    expect(field).toHaveValue('0.5');
    expect(onUpdate).not.toHaveBeenCalled();

    await user.tab();
    expect(onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0].timing).toEqual({
      globalCooldown: 0.5,
    });

    await user.clear(field);
    await user.type(field, '0');
    await user.tab();
    expect(onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0].timing).toEqual({
      globalCooldown: 0,
    });
  });

  it('shows an inline error and keeps a negative value so save can be blocked', async () => {
    const user = userEvent.setup();
    const { onUpdate } = mountEditor({
      ...createDefaultCombatConstants(),
      timing: { globalCooldown: 0.75 },
    });

    const field = await openGlobalCooldown(user);
    await user.clear(field);
    await user.type(field, '-1');
    await user.tab();

    const lastCall = onUpdate.mock.calls[onUpdate.mock.calls.length - 1][0] as CombatConstantsData;
    expect(lastCall.timing?.globalCooldown).toBe(-1);
    expect(field).toHaveAccessibleDescription(MIN_0_NUMBER_ERROR);
  });
});
