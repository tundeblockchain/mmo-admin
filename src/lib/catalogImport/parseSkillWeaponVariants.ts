import { EMPTY_STRING_ERROR, OBJECT_ERROR, UNKNOWN_VARIANT_KEY_ERROR } from '../catalogSchema';
import type { SkillWeaponVariant, WeaponVariantKey, SkillWeaponVariants } from '../../types/catalog';
import { isWeaponVariantKey } from '../weaponVariants';
import {
  parseDisplacement,
  parseVariantTiming,
  rejectUnknownFields,
} from './parseSkillWeaponVariantFields';
import { isRecord, pushError, readOptionalNumber, readOptionalString } from './parseHelpers';
import type { FieldError } from './types';

const VARIANT_FIELDS = new Set([
  'damageMultiplier',
  'timing',
  'range',
  'animationKey',
  'displacement',
]);

export function parseWeaponVariants(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): SkillWeaponVariants | null | undefined {
  const value = record.weaponVariants;
  if (value === undefined) {
    return null;
  }
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }

  const extraKeys = Object.keys(value).filter((key) => !isWeaponVariantKey(key));
  if (extraKeys.length > 0) {
    extraKeys.forEach((key) => {
      pushError(errors, `${path}.${key}`, UNKNOWN_VARIANT_KEY_ERROR);
    });
    return undefined;
  }

  const parsed: SkillWeaponVariants = {};
  let valid = true;
  for (const key of Object.keys(value) as WeaponVariantKey[]) {
    const variant = parseWeaponVariant(value[key], `${path}.${key}`, errors);
    if (variant === undefined) {
      valid = false;
      continue;
    }
    parsed[key] = variant;
  }

  if (!valid) {
    return undefined;
  }
  if (parsed['1h'] === undefined && parsed['2h'] === undefined) {
    return null;
  }
  return parsed;
}

function parseWeaponVariant(
  value: unknown,
  path: string,
  errors: FieldError[],
): SkillWeaponVariant | undefined {
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }
  if (!rejectUnknownFields(value, VARIANT_FIELDS, path, errors)) {
    return undefined;
  }

  const damageMultiplier = readOptionalNumber(
    value,
    'damageMultiplier',
    `${path}.damageMultiplier`,
    errors,
  );
  const range = readOptionalNumber(value, 'range', `${path}.range`, errors);
  const animationKey = readOptionalString(value, 'animationKey', `${path}.animationKey`, errors);
  const timing = parseVariantTiming(value, `${path}.timing`, errors);
  const displacement = parseDisplacement(value, `${path}.displacement`, errors);

  if (timing === undefined || displacement === undefined) {
    return undefined;
  }
  if (damageMultiplier === undefined && 'damageMultiplier' in value) {
    return undefined;
  }
  if (range === undefined && 'range' in value) {
    return undefined;
  }
  if (animationKey !== undefined && animationKey.trim() === '') {
    pushError(errors, `${path}.animationKey`, EMPTY_STRING_ERROR);
    return undefined;
  }
  if (animationKey === undefined && 'animationKey' in value) {
    return undefined;
  }

  return {
    ...(damageMultiplier !== undefined ? { damageMultiplier } : {}),
    ...(timing ? { timing } : {}),
    ...(range !== undefined ? { range } : {}),
    ...(animationKey !== undefined ? { animationKey } : {}),
    ...(displacement ? { displacement } : {}),
  };
}
