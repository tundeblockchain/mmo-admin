import {
  DISPLACEMENT_DISTANCE_ERROR,
  DISPLACEMENT_DURATION_ERROR,
  DISPLACEMENT_KINDS,
  EMPTY_STRING_ERROR,
  ENUM_ERROR,
  MIN_0_INTEGER_ERROR,
  MIN_0_NUMBER_ERROR,
} from '../catalogSchema';
import type { SkillDisplacement, WeaponVariant, WeaponVariants } from '../../types/catalog';
import {
  requireAtLeast,
  requireInRangeExclusiveMin,
  requireInteger,
  requireIntegerInRange,
  type FieldErrors,
} from './fieldRules';

export function getWeaponVariantsFieldErrors(
  variants: WeaponVariants | undefined,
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

function variantFieldErrors(variant: WeaponVariant, prefix: string): FieldErrors {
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
    requireInteger(variant.timing.castMs, errors, `${prefix}.timing.castMs`);
    requireInteger(variant.timing.activeMs, errors, `${prefix}.timing.activeMs`);
    requireInteger(variant.timing.recoveryMs, errors, `${prefix}.timing.recoveryMs`);
    requireAtLeast(variant.timing.castMs, 0, errors, `${prefix}.timing.castMs`, MIN_0_INTEGER_ERROR);
    requireAtLeast(
      variant.timing.activeMs,
      0,
      errors,
      `${prefix}.timing.activeMs`,
      MIN_0_INTEGER_ERROR,
    );
    requireAtLeast(
      variant.timing.recoveryMs,
      0,
      errors,
      `${prefix}.timing.recoveryMs`,
      MIN_0_INTEGER_ERROR,
    );
  }
  if (variant.displacement) {
    Object.assign(errors, displacementFieldErrors(variant.displacement, `${prefix}.displacement`));
  }
  return errors;
}

function displacementFieldErrors(displacement: SkillDisplacement, prefix: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!(DISPLACEMENT_KINDS as readonly string[]).includes(displacement.kind)) {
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
