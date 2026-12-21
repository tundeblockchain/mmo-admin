import { describe, expect, it } from 'vitest';
import {
  DISPLACEMENT_DISTANCE_ERROR,
  DISPLACEMENT_DURATION_ERROR,
  EMPTY_STRING_ERROR,
  ENUM_ERROR,
  MIN_0_INTEGER_ERROR,
  MIN_0_NUMBER_ERROR,
} from '../catalogSchema';
import { createDefaultSkill } from '../catalogDefaults';
import { getSkillFieldErrors } from '../catalogValidation';
import { getWeaponVariantsFieldErrors } from './weaponVariantValidation';

describe('weaponVariantValidation', () => {
  it('accepts omitted variants and in-range overrides', () => {
    expect(getWeaponVariantsFieldErrors(undefined)).toEqual({});
    expect(
      getWeaponVariantsFieldErrors({
        '1h': {
          animationKey: 'vanguard_overrun_1h',
          damageMultiplier: 0,
          range: 10,
          timing: { castMs: 0, activeMs: 0, recoveryMs: 0 },
          displacement: { kind: 'dash', maxDistance: 10, durationMs: 600 },
        },
      }),
    ).toEqual({});
  });

  it('rejects out-of-range variant fields', () => {
    const errors = getWeaponVariantsFieldErrors({
      '1h': {
        animationKey: '   ',
        damageMultiplier: -1,
        range: -0.1,
        timing: { castMs: -1, activeMs: 1.5, recoveryMs: 0 },
        displacement: { kind: 'blink' as 'dash', maxDistance: 0, durationMs: 5001 },
      },
    });

    expect(errors['weaponVariants.1h.animationKey']).toBe(EMPTY_STRING_ERROR);
    expect(errors['weaponVariants.1h.damageMultiplier']).toBe(MIN_0_NUMBER_ERROR);
    expect(errors['weaponVariants.1h.range']).toBe(MIN_0_NUMBER_ERROR);
    expect(errors['weaponVariants.1h.timing.castMs']).toBe(MIN_0_INTEGER_ERROR);
    expect(errors['weaponVariants.1h.displacement.kind']).toBe(ENUM_ERROR);
    expect(errors['weaponVariants.1h.displacement.maxDistance']).toBe(DISPLACEMENT_DISTANCE_ERROR);
    expect(errors['weaponVariants.1h.displacement.durationMs']).toBe(DISPLACEMENT_DURATION_ERROR);
  });

  it('accepts a partial timing override', () => {
    expect(
      getWeaponVariantsFieldErrors({
        '1h': { timing: { recoveryMs: 400 } },
      }),
    ).toEqual({});
  });

  it('blocks saving a skill whose variant displacement is invalid', () => {
    const skill = {
      ...createDefaultSkill(),
      skillId: 'vanguard_overrun',
      weaponVariants: {
        '2h': { displacement: { kind: 'leap' as const, maxDistance: 40, durationMs: 250 } },
      },
    };

    expect(getSkillFieldErrors(skill)['weaponVariants.2h.displacement.maxDistance']).toBe(
      DISPLACEMENT_DISTANCE_ERROR,
    );
  });
});
