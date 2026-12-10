import { describe, expect, it } from 'vitest';
import { ENUM_ERROR } from '../catalogSchema';
import { createDefaultSkill } from '../catalogDefaults';
import { parseSkillDefinition } from './parseSkillCore';
import type { FieldError } from './types';

function parse(value: unknown): { skill: ReturnType<typeof parseSkillDefinition>; errors: FieldError[] } {
  const errors: FieldError[] = [];
  return { skill: parseSkillDefinition(value, 'skill.0', errors), errors };
}

describe('parseSkillDefinition effect', () => {
  it('loads a skill that omits effect', () => {
    const withoutEffect = {
      ...createDefaultSkill(),
      skillId: 'warden_mend',
      classId: 'warden',
    };
    delete withoutEffect.effect;

    const { skill, errors } = parse(withoutEffect);

    expect(errors).toEqual([]);
    expect(skill?.effect).toBeUndefined();
    expect(skill?.skillId).toBe('warden_mend');
  });

  it('keeps heal when the field is present', () => {
    const { skill, errors } = parse({
      ...createDefaultSkill(),
      skillId: 'warden_mend',
      classId: 'warden',
      effect: 'heal',
    });

    expect(errors).toEqual([]);
    expect(skill?.effect).toBe('heal');
  });

  it('rejects an invalid effect value', () => {
    const { skill, errors } = parse({
      ...createDefaultSkill(),
      skillId: 'warden_mend',
      classId: 'warden',
      effect: 'burn',
    });

    expect(skill).toBeUndefined();
    expect(errors).toContainEqual({ path: 'skill.0.effect', message: ENUM_ERROR });
  });
});
