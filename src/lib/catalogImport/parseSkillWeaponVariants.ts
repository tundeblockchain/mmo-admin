import {
  DISPLACEMENT_KINDS,
  ENUM_ERROR,
  OBJECT_ERROR,
  UNKNOWN_FIELD_ERROR,
  UNKNOWN_VARIANT_KEY_ERROR,
} from '../catalogSchema';
import type {
  DisplacementKind,
  SkillDisplacement,
  WeaponVariant,
  WeaponVariantKey,
  WeaponVariantTiming,
  WeaponVariants,
} from '../../types/catalog';
import { isWeaponVariantKey } from '../weaponVariants';
import {
  isRecord,
  pushError,
  readEnum,
  readNumber,
  readOptionalNumber,
  readOptionalObject,
  readOptionalString,
} from './parseHelpers';
import type { FieldError } from './types';

const VARIANT_FIELDS = new Set([
  'damageMultiplier',
  'timing',
  'range',
  'animationKey',
  'displacement',
]);
const TIMING_FIELDS = new Set(['castMs', 'activeMs', 'recoveryMs']);
const DISPLACEMENT_FIELDS = new Set(['kind', 'maxDistance', 'durationMs']);

export function parseWeaponVariants(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): WeaponVariants | null | undefined {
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

  const parsed: WeaponVariants = {};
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
): WeaponVariant | undefined {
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

function parseVariantTiming(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): WeaponVariantTiming | null | undefined {
  const value = record.timing;
  if (value === undefined) {
    return null;
  }
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }
  if (!rejectUnknownFields(value, TIMING_FIELDS, path, errors)) {
    return undefined;
  }
  const castMs = readNumber(value, 'castMs', `${path}.castMs`, errors);
  const activeMs = readNumber(value, 'activeMs', `${path}.activeMs`, errors);
  const recoveryMs = readNumber(value, 'recoveryMs', `${path}.recoveryMs`, errors);
  if (castMs === undefined || activeMs === undefined || recoveryMs === undefined) {
    return undefined;
  }
  return { castMs, activeMs, recoveryMs };
}

function parseDisplacement(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): SkillDisplacement | null | undefined {
  const value = readOptionalObject(record, 'displacement', path, errors);
  if (value === undefined) {
    return record.displacement === undefined ? null : undefined;
  }
  if (!rejectUnknownFields(value, DISPLACEMENT_FIELDS, path, errors)) {
    return undefined;
  }
  const kindRaw = readOptionalString(value, 'kind', `${path}.kind`, errors);
  const kind = readEnum<DisplacementKind>(
    kindRaw,
    DISPLACEMENT_KINDS,
    `${path}.kind`,
    errors,
    ENUM_ERROR,
  );
  const maxDistance = readNumber(value, 'maxDistance', `${path}.maxDistance`, errors);
  const durationMs = readNumber(value, 'durationMs', `${path}.durationMs`, errors);
  if (kind === undefined || maxDistance === undefined || durationMs === undefined) {
    return undefined;
  }
  return { kind, maxDistance, durationMs };
}

function rejectUnknownFields(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  path: string,
  errors: FieldError[],
): boolean {
  const extra = Object.keys(record).filter((key) => !allowed.has(key));
  extra.forEach((key) => {
    pushError(errors, `${path}.${key}`, UNKNOWN_FIELD_ERROR);
  });
  return extra.length === 0;
}
