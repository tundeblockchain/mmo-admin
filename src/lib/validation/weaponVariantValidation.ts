import {
  DISPLACEMENT_DISTANCE_ERROR,
  DISPLACEMENT_DURATION_ERROR,
  EMPTY_STRING_ERROR,
  ENUM_ERROR,
  MIN_0_INTEGER_ERROR,
  MIN_0_NUMBER_ERROR,
  SKILL_DISPLACEMENT_KINDS,
} from '../catalogSchema';
import type { SkillWeaponDisplacement, SkillWeaponVariant, SkillWeaponVariants } from '../../types/catalog';
import {
  requireAtLeast,
  requireInRangeExclusiveMin,
  requireInteger,
  requireIntegerInRange,
  type FieldErrors,
} from './fieldRules';

export function getWeaponVariantsFieldErrors(
  variants: SkillWeaponVariants | undefined,
): FieldErrors {
  if (variants === undefined) {
    return {};
  }

  const errors: FieldErrors = {};
  if (variants['1h'] !== undefined) {
    Object.assign(errors, variantFieldErrors(variants['1h'], 'weaponVariants.1h'));
  }
  if (variants['2h'] !== undefined) {
    Object.assign(errors, variantFieldErrors(variants['2h'], 'weaponVariants.2h'));
  }
  return errors;
}

function variantFieldErrors(variant: SkillWeaponVariant, prefix: string): FieldErrors {
  const errors: FieldErrors = {};
  if (variant.damageMultiplier !== undefined) {
    requireAtLeast(
      variant.damageMultiplier,
      0,
      errors,
      `${prefix}.damageMultiplier`,
      MIN_0_NUMBER_ERROR,
    );
  }
  if (variant.range !== undefined) {
    requireAtLeast(variant.range, 0, errors, `${prefix}.range`, MIN_0_NUMBER_ERROR);
  }
  if (variant.animationKey !== undefined && variant.animationKey.trim() === '') {
    errors[`${prefix}.animationKey`] = EMPTY_STRING_ERROR;
  }
  if (variant.timing) {
    Object.assign(errors, timingFieldErrors(variant.timing, `${prefix}.timing`));
  }
  if (variant.displacement) {
    Object.assign(errors, displacementFieldErrors(variant.displacement, `${prefix}.displacement`));
  }
  return errors;
}

function timingFieldErrors(
  timing: NonNullable<SkillWeaponVariant['timing']>,
  prefix: string,
): FieldErrors {
  const errors: FieldErrors = {};
  const fields = ['castMs', 'activeMs', 'recoveryMs'] as const;
  for (const field of fields) {
    const value = timing[field];
    if (value === undefined) {
      continue;
    }
    requireInteger(value, errors, `${prefix}.${field}`);
    if (errors[`${prefix}.${field}`] === undefined) {
      requireAtLeast(value, 0, errors, `${prefix}.${field}`, MIN_0_INTEGER_ERROR);
    }
  }
  return errors;
}

function displacementFieldErrors(displacement: SkillWeaponDisplacement, prefix: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!(SKILL_DISPLACEMENT_KINDS as readonly string[]).includes(displacement.kind)) {
    errors[`${prefix}.kind`] = ENUM_ERROR;
  }
  requireInRangeExclusiveMin(
    displacement.maxDistance,
    0,
    30,
    errors,
    `${prefix}.maxDistance`,
    DISPLACEMENT_DISTANCE_ERROR,
  );
  requireIntegerInRange(
    displacement.durationMs,
    1,
    5000,
    errors,
    `${prefix}.durationMs`,
    DISPLACEMENT_DURATION_ERROR,
  );
  return errors;
}
