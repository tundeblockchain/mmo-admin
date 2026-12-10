import { describe, expect, it } from 'vitest';
import type { SkillDefinition } from '../types/catalog';
import { createDefaultSkill } from './catalogDefaults';
import {
  resolveSkillEffect,
  withDefaultSkillEffect,
  withDefaultSkillEffects,
} from './skillEffects';

function skillWithoutEffect(): SkillDefinition {
  const skill = createDefaultSkill();
  delete skill.effect;
  return skill;
}

describe('skillEffects', () => {
  it('defaults a missing effect to damage', () => {
    expect(resolveSkillEffect(undefined)).toBe('damage');
    expect(resolveSkillEffect('heal')).toBe('heal');
  });

  it('writes damage onto skills that omit effect', () => {
    const skill = skillWithoutEffect();

    expect(skill.effect).toBeUndefined();
    expect(withDefaultSkillEffect(skill).effect).toBe('damage');
  });

  it('keeps heal when present and defaults a skill list for publish', () => {
    const heal = withDefaultSkillEffect({ ...createDefaultSkill(), effect: 'heal' });
    const withoutEffect = skillWithoutEffect();

    expect(heal.effect).toBe('heal');
    expect(withDefaultSkillEffects([withoutEffect, heal])).toEqual([
      { ...withoutEffect, effect: 'damage' },
      heal,
    ]);
  });
});
