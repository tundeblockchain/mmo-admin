import { describe, expect, it } from 'vitest';
import { createDefaultSkill } from '../catalogDefaults';
import {
  ENUM_ERROR,
  OBJECT_ERROR,
  UNKNOWN_VARIANT_KEY_ERROR,
} from '../catalogSchema';
import { parseSkillDefinition } from './parseSkillCore';
import type { FieldError } from './types';

function parse(value: unknown): { skill: ReturnType<typeof parseSkillDefinition>; errors: FieldError[] } {
  const errors: FieldError[] = [];
  return { skill: parseSkillDefinition(value, 'skill.0', errors), errors };
}

describe('parseSkillDefinition weaponVariants', () => {
  it('loads a skill that omits weaponVariants unchanged', () => {
    const without = { ...createDefaultSkill(), skillId: 'vanguard_brace' };
    delete without.weaponVariants;

    const { skill, errors } = parse(without);

    expect(errors).toEqual([]);
    expect(skill?.weaponVariants).toBeUndefined();
    expect(skill?.skillId).toBe('vanguard_brace');
  });

  it('parses 1h and 2h variants and omits empty maps', () => {
    const { skill, errors } = parse({
      ...createDefaultSkill(),
      skillId: 'vanguard_overrun',
      weaponVariants: {
        '1h': {
          animationKey: 'vanguard_overrun_1h',
          damageMultiplier: 1.25,
          range: 10,
          timing: { castMs: 100, activeMs: 600, recoveryMs: 450 },
          displacement: { kind: 'dash', maxDistance: 10, durationMs: 600 },
        },
        '2h': { animationKey: 'vanguard_overrun_2h' },
      },
    });

    expect(errors).toEqual([]);
    expect(skill?.weaponVariants).toEqual({
      '1h': {
        animationKey: 'vanguard_overrun_1h',
        damageMultiplier: 1.25,
        range: 10,
        timing: { castMs: 100, activeMs: 600, recoveryMs: 450 },
        displacement: { kind: 'dash', maxDistance: 10, durationMs: 600 },
      },
      '2h': { animationKey: 'vanguard_overrun_2h' },
    });
  });

  it('rejects unknown variant keys', () => {
    const { skill, errors } = parse({
      ...createDefaultSkill(),
      weaponVariants: { '3h': { animationKey: 'nope' } },
    });

    expect(skill).toBeUndefined();
    expect(errors).toContainEqual({
      path: 'skill.0.weaponVariants.3h',
      message: UNKNOWN_VARIANT_KEY_ERROR,
    });
  });

  it('rejects a non-object variants map and an invalid displacement kind', () => {
    expect(parse({ ...createDefaultSkill(), weaponVariants: [] }).errors).toContainEqual({
      path: 'skill.0.weaponVariants',
      message: OBJECT_ERROR,
    });

    const { skill, errors } = parse({
      ...createDefaultSkill(),
      weaponVariants: {
        '1h': { displacement: { kind: 'teleport', maxDistance: 5, durationMs: 200 } },
      },
    });
    expect(skill).toBeUndefined();
    expect(errors).toContainEqual({
      path: 'skill.0.weaponVariants.1h.displacement.kind',
      message: ENUM_ERROR,
    });
  });
});
