import { MIN_0_NUMBER_ERROR, OBJECT_ERROR, UNKNOWN_FIELD_ERROR } from '../catalogSchema';
import type { CombatConstantsData } from '../../types/catalog';
import { isRecord, pushError, readOptionalNumber } from './parseHelpers';
import type { FieldError } from './types';

/** Contract timing keys from MMO-Infrastructure CombatTimingConstants / OpenAPI. */
export const COMBAT_TIMING_KEYS = [
  'globalCooldown',
  'outOfCombatHpRegen',
  'outOfCombatResourceRegen',
  'combatDropoffSeconds',
] as const;

const TIMING_KEY_SET: ReadonlySet<string> = new Set(COMBAT_TIMING_KEYS);

type CombatTiming = NonNullable<CombatConstantsData['timing']>;
type TimingKey = (typeof COMBAT_TIMING_KEYS)[number];

export function parseCombatTiming(
  record: Record<string, unknown>,
  path: string,
  errors: FieldError[],
): CombatTiming | null | undefined {
  const value = record.timing;
  if (value === undefined) {
    return null;
  }
  if (!isRecord(value)) {
    pushError(errors, path, OBJECT_ERROR);
    return undefined;
  }

  const extra = Object.keys(value).filter((key) => !TIMING_KEY_SET.has(key));
  extra.forEach((key) => {
    pushError(errors, `${path}.${key}`, UNKNOWN_FIELD_ERROR);
  });
  if (extra.length > 0) {
    return undefined;
  }

  const timing: CombatTiming = {};
  let valid = true;
  for (const key of COMBAT_TIMING_KEYS) {
    const parsed = readTimingNumber(value, key, `${path}.${key}`, errors);
    if (parsed === undefined) {
      if (key in value) {
        valid = false;
      }
      continue;
    }
    timing[key] = parsed;
  }

  if (!valid) {
    return undefined;
  }
  return Object.keys(timing).length > 0 ? timing : null;
}

function readTimingNumber(
  record: Record<string, unknown>,
  key: TimingKey,
  path: string,
  errors: FieldError[],
): number | undefined {
  const parsed = readOptionalNumber(record, key, path, errors);
  if (parsed === undefined) {
    return undefined;
  }
  if (key === 'globalCooldown' && parsed < 0) {
    pushError(errors, path, MIN_0_NUMBER_ERROR);
    return undefined;
  }
  return parsed;
}
