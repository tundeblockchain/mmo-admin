import type { CatalogEntityData, SkillDefinition, SkillEffect } from '../types/catalog';
import { DEFAULT_SKILL_EFFECT } from './catalogSchema';

export function resolveSkillEffect(effect: SkillEffect | undefined): SkillEffect {
  return effect ?? DEFAULT_SKILL_EFFECT;
}

export function withDefaultSkillEffect(skill: SkillDefinition): SkillDefinition {
  return { ...skill, effect: resolveSkillEffect(skill.effect) };
}

export function withDefaultSkillEffects(data: CatalogEntityData): CatalogEntityData {
  if (!Array.isArray(data)) {
    return data;
  }

  return (data as SkillDefinition[]).map(withDefaultSkillEffect);
}
