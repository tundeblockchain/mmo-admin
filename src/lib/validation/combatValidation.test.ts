import { describe, expect, it } from 'vitest';
import { MIN_0_NUMBER_ERROR, NUMBER_ERROR } from '../catalogSchema';
import { createDefaultCombatConstants } from '../catalogDefaults';
import { getCombatConstantsFieldErrors } from './combatValidation';

describe('getCombatConstantsFieldErrors timing.globalCooldown', () => {
  it('accepts a missing value, 0, and a seeded decimal', () => {
    expect(getCombatConstantsFieldErrors(createDefaultCombatConstants())).toEqual({});
    expect(
      getCombatConstantsFieldErrors({
        ...createDefaultCombatConstants(),
        timing: { globalCooldown: 0 },
      }),
    ).toEqual({});
    expect(
      getCombatConstantsFieldErrors({
        ...createDefaultCombatConstants(),
        timing: { globalCooldown: 0.75 },
      }),
    ).toEqual({});
  });

  it('rejects negatives, NaN, and Infinity', () => {
    expect(
      getCombatConstantsFieldErrors({
        ...createDefaultCombatConstants(),
        timing: { globalCooldown: -1 },
      })['timing.globalCooldown'],
    ).toBe(MIN_0_NUMBER_ERROR);

    expect(
      getCombatConstantsFieldErrors({
        ...createDefaultCombatConstants(),
        timing: { globalCooldown: Number.NaN },
      })['timing.globalCooldown'],
    ).toBe(NUMBER_ERROR);

    expect(
      getCombatConstantsFieldErrors({
        ...createDefaultCombatConstants(),
        timing: { globalCooldown: Number.POSITIVE_INFINITY },
      })['timing.globalCooldown'],
    ).toBe(NUMBER_ERROR);
  });
});
