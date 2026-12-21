import type {
  SkillWeaponVariant,
  WeaponVariantKey,
  SkillWeaponVariantTiming,
  SkillWeaponVariants,
} from '../types/catalog';
import { WEAPON_VARIANT_KEYS } from './catalogSchema';

export function isWeaponVariantKey(value: string): value is WeaponVariantKey {
  return (WEAPON_VARIANT_KEYS as readonly string[]).includes(value);
}

export function compactWeaponVariantTiming(
  timing: SkillWeaponVariantTiming,
): SkillWeaponVariantTiming | undefined {
  const next: SkillWeaponVariantTiming = {};
  if (timing.castMs !== undefined) {
    next.castMs = timing.castMs;
  }
  if (timing.activeMs !== undefined) {
    next.activeMs = timing.activeMs;
  }
  if (timing.recoveryMs !== undefined) {
    next.recoveryMs = timing.recoveryMs;
  }
  if (
    next.castMs === undefined &&
    next.activeMs === undefined &&
    next.recoveryMs === undefined
  ) {
    return undefined;
  }
  return next;
}

export function compactWeaponVariant(variant: SkillWeaponVariant): SkillWeaponVariant {
  const next: SkillWeaponVariant = {};
  if (variant.damageMultiplier !== undefined) {
    next.damageMultiplier = variant.damageMultiplier;
  }
  if (variant.timing) {
    const timing = compactWeaponVariantTiming(variant.timing);
    if (timing) {
      next.timing = timing;
    }
  }
  if (variant.range !== undefined) {
    next.range = variant.range;
  }
  if (variant.animationKey !== undefined && variant.animationKey.trim() !== '') {
    next.animationKey = variant.animationKey;
  }
  if (variant.displacement) {
    next.displacement = variant.displacement;
  }
  return next;
}

export function compactWeaponVariants(
  variants: SkillWeaponVariants | undefined,
): SkillWeaponVariants | undefined {
  if (variants === undefined) {
    return undefined;
  }

  const next: SkillWeaponVariants = {};
  for (const key of WEAPON_VARIANT_KEYS) {
    if (variants[key] !== undefined) {
      next[key] = compactWeaponVariant(variants[key]);
    }
  }

  if (next['1h'] === undefined && next['2h'] === undefined) {
    return undefined;
  }
  return next;
}

export function setVariantEnabled(
  variants: SkillWeaponVariants | undefined,
  key: WeaponVariantKey,
  enabled: boolean,
): SkillWeaponVariants | undefined {
  if (!enabled) {
    const next = { ...variants };
    delete next[key];
    return compactWeaponVariants(next);
  }
  return compactWeaponVariants({ ...variants, [key]: variants?.[key] ?? {} });
}

export function replaceVariant(
  variants: SkillWeaponVariants | undefined,
  key: WeaponVariantKey,
  variant: SkillWeaponVariant,
): SkillWeaponVariants {
  return { ...variants, [key]: compactWeaponVariant(variant) };
}
