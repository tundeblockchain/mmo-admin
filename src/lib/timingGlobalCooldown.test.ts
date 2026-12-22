import { describe, expect, it } from 'vitest';
import { createDefaultCombatConstants } from './catalogDefaults';
import { setTimingGlobalCooldown } from './timingGlobalCooldown';

describe('setTimingGlobalCooldown', () => {
  it('omits the nested field instead of writing a default', () => {
    const data = setTimingGlobalCooldown(
      {
        ...createDefaultCombatConstants(),
        timing: {
          globalCooldown: 0.75,
          outOfCombatHpRegen: 0.05,
          outOfCombatResourceRegen: 0.1,
          combatDropoffSeconds: 10,
        },
      },
      undefined,
    );

    expect(data.timing).toEqual({
      outOfCombatHpRegen: 0.05,
      outOfCombatResourceRegen: 0.1,
      combatDropoffSeconds: 10,
    });
    expect(Object.prototype.hasOwnProperty.call(data.timing, 'globalCooldown')).toBe(false);
    expect(JSON.parse(JSON.stringify(data)).timing).toEqual({
      outOfCombatHpRegen: 0.05,
      outOfCombatResourceRegen: 0.1,
      combatDropoffSeconds: 10,
    });
  });

  it('drops an empty timing object when globalCooldown was the only key', () => {
    const data = setTimingGlobalCooldown(
      { ...createDefaultCombatConstants(), timing: { globalCooldown: 0.75 } },
      undefined,
    );

    expect(data.timing).toBeUndefined();
    expect(JSON.parse(JSON.stringify(data)).timing).toBeUndefined();
  });

  it('stores 0 as a present value', () => {
    const data = setTimingGlobalCooldown(createDefaultCombatConstants(), 0);

    expect(data.timing).toEqual({ globalCooldown: 0 });
  });
});
