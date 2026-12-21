import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateCatalogJson } from './catalogImport/validateBundle';
import type { ItemDefinition, SkillDefinition } from '../types/catalog';

const seedPath = resolve(process.cwd(), 'seed/combat-0.1.0.json');

const VANGUARD_SKILL_IDS = [
  'vanguard_cleaving_strike',
  'vanguard_shield_breaker',
  'vanguard_brace',
  'vanguard_counterblow',
  'vanguard_war_cry',
  'vanguard_earthshatter',
  'vanguard_unbreakable',
  'vanguard_overrun',
] as const;

const VANGUARD_SKILLS_WITH_VARIANTS = VANGUARD_SKILL_IDS.filter(
  (skillId) => skillId !== 'vanguard_unbreakable',
);

describe('combat-0.1.0 Vanguard weapon seed', () => {
  it('adds the two Vanguard weapons with unused wire ids 6 and 7', () => {
    const result = validateCatalogJson(readFileSync(seedPath, 'utf8'));
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    const items = result.bundle.item ?? [];
    const wireIds = items.map((item: ItemDefinition) => item.wireId);
    expect(new Set(wireIds).size).toBe(wireIds.length);

    const arming = items.find((item) => item.id === 'vanguard_arming_sword');
    const greatsword = items.find((item) => item.id === 'vanguard_greatsword');
    expect(arming).toMatchObject({ wireId: 6, weaponType: '1h' });
    expect(greatsword).toMatchObject({ wireId: 7, weaponType: '2h' });
  });

  it('adds 1h and 2h animation keys and displacement defaults on Vanguard skills', () => {
    const result = validateCatalogJson(readFileSync(seedPath, 'utf8'));
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    const skills = result.bundle.skill ?? [];
    for (const skillId of VANGUARD_SKILL_IDS) {
      expect(
        skills.find((entry: SkillDefinition) => entry.skillId === skillId),
        skillId,
      ).toBeDefined();
    }

    const unbreakable = skills.find((entry) => entry.skillId === 'vanguard_unbreakable');
    expect(unbreakable?.kind).toBe('passive');
    expect(unbreakable?.weaponVariants).toBeUndefined();

    for (const skillId of VANGUARD_SKILLS_WITH_VARIANTS) {
      const skill = skills.find((entry: SkillDefinition) => entry.skillId === skillId);
      expect(skill?.weaponVariants?.['1h']?.animationKey).toBe(`${skillId}_1h`);
      expect(skill?.weaponVariants?.['2h']?.animationKey).toBe(`${skillId}_2h`);
    }

    const overrun = skills.find((entry) => entry.skillId === 'vanguard_overrun');
    const earthshatter = skills.find((entry) => entry.skillId === 'vanguard_earthshatter');
    const overrunDisplacement = { kind: 'dash', maxDistance: 10, durationMs: 600 };
    const earthshatterDisplacement = { kind: 'leap', maxDistance: 5, durationMs: 250 };
    expect(overrun?.weaponVariants?.['1h']?.displacement).toEqual(overrunDisplacement);
    expect(overrun?.weaponVariants?.['2h']?.displacement).toEqual(overrunDisplacement);
    expect(earthshatter?.weaponVariants?.['1h']?.displacement).toEqual(earthshatterDisplacement);
    expect(earthshatter?.weaponVariants?.['2h']?.displacement).toEqual(earthshatterDisplacement);
  });
});
