import {
  ENUM_ERROR,
  OBJECT_ERROR,
  SKILL_DISPLACEMENT_KINDS,
  UNKNOWN_FIELD_ERROR,
} from '../catalogSchema';
import type {
  SkillDisplacementKind,
  SkillWeaponDisplacement,
  SkillWeaponVariantTiming,
} from '../../types/catalog';
import { compactWeaponVariantTiming } from '../weaponVariants';
import {
  isRecord,
  pushError,
  readEnum,
  readNumber,
  readOptionalNumber,
  readOptionalObject,
  readString,
} from './parseHelpers';
import type { FieldError } from './types';

const TIMING_FIELDS = new Set(['castMs', 'activeMs', 'recoveryMs']);
const DISPLACEMENT_FIELDS = new Set(['kind', 'maxDistance', 'durationMs']);

export function rejectUnknownFields(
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

export function parseVariantTiming(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): SkillWeaponVariantTiming | null | undefined {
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
  const castMs = readOptionalNumber(value, 'castMs', `${path}.castMs`, errors);
  const activeMs = readOptionalNumber(value, 'activeMs', `${path}.activeMs`, errors);
  const recoveryMs = readOptionalNumber(value, 'recoveryMs', `${path}.recoveryMs`, errors);
  if (castMs === undefined && 'castMs' in value) {
    return undefined;
  }
  if (activeMs === undefined && 'activeMs' in value) {
    return undefined;
  }
  if (recoveryMs === undefined && 'recoveryMs' in value) {
    return undefined;
  }
  return (
    compactWeaponVariantTiming({
      ...(castMs !== undefined ? { castMs } : {}),
      ...(activeMs !== undefined ? { activeMs } : {}),
      ...(recoveryMs !== undefined ? { recoveryMs } : {}),
    }) ?? null
  );
}

export function parseDisplacement(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): SkillWeaponDisplacement | null | undefined {
  const value = readOptionalObject(record, 'displacement', path, errors);
  if (value === undefined) {
    return record.displacement === undefined ? null : undefined;
  }
  if (!rejectUnknownFields(value, DISPLACEMENT_FIELDS, path, errors)) {
    return undefined;
  }
  const kindRaw = readString(value, 'kind', `${path}.kind`, errors);
  const kind = readEnum<SkillDisplacementKind>(
    kindRaw,
    SKILL_DISPLACEMENT_KINDS,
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
