import { describe, expect, it } from 'vitest';
import { MIN_0_NUMBER_ERROR, NUMBER_ERROR, OBJECT_ERROR, UNKNOWN_FIELD_ERROR } from '../catalogSchema';
import { createDefaultCombatConstants } from '../catalogDefaults';
import { applyCatalogImport } from './applyImport';
import { getDraftStoreSnapshot, clearDraftStoreForTesting } from '../../hooks/draftStore';
import { COMBAT_TIMING_KEYS } from './parseCombatTiming';
import { parseCombatConstants } from './parseCombat';
import type { FieldError } from './types';

const CONTRACT_TIMING = {
  globalCooldown: 0.75,
  outOfCombatHpRegen: 0.05,
  outOfCombatResourceRegen: 0.1,
  combatDropoffSeconds: 10,
} as const;

function parse(value: unknown): {
  data: ReturnType<typeof parseCombatConstants>;
  errors: FieldError[];
} {
  const errors: FieldError[] = [];
  return { data: parseCombatConstants(value, 'combat-constants', errors), errors };
}

function payloadWithTiming(timing: unknown) {
  return { ...createDefaultCombatConstants(), timing };
}

describe('parseCombatConstants contract timing keys', () => {
  it('lists the four Infra contract keys', () => {
    expect([...COMBAT_TIMING_KEYS]).toEqual([
      'globalCooldown',
      'outOfCombatHpRegen',
      'outOfCombatResourceRegen',
      'combatDropoffSeconds',
    ]);
  });

  it('keeps every contract timing key on import', () => {
    const { data, errors } = parse(payloadWithTiming(CONTRACT_TIMING));

    expect(errors).toEqual([]);
    expect(data?.timing).toEqual(CONTRACT_TIMING);
  });

  it('round-trips all timing keys through JSON save payload', () => {
    const { data, errors } = parse(payloadWithTiming(CONTRACT_TIMING));

    expect(errors).toEqual([]);
    expect(JSON.parse(JSON.stringify(data)).timing).toEqual(CONTRACT_TIMING);
  });

  it('writes imported timing keys onto the combat-constants draft', () => {
    clearDraftStoreForTesting();
    const { data, errors } = parse(payloadWithTiming(CONTRACT_TIMING));
    expect(errors).toEqual([]);
    expect(data).toBeDefined();
    if (!data) {
      return;
    }

    applyCatalogImport({ 'combat-constants': data }, getDraftStoreSnapshot(), {
      'combat-constants': 1,
    });
    expect(getDraftStoreSnapshot()['combat-constants']?.data).toEqual(
      expect.objectContaining({ timing: CONTRACT_TIMING }),
    );
  });

  it('rejects invalid timing values', () => {
    expect(parse(payloadWithTiming({ outOfCombatHpRegen: '0.05' })).errors).toContainEqual({
      path: 'combat-constants.timing.outOfCombatHpRegen',
      message: NUMBER_ERROR,
    });
    expect(parse(payloadWithTiming({ outOfCombatResourceRegen: Number.NaN })).errors).toContainEqual({
      path: 'combat-constants.timing.outOfCombatResourceRegen',
      message: NUMBER_ERROR,
    });
    expect(parse(payloadWithTiming({ combatDropoffSeconds: Number.POSITIVE_INFINITY })).errors).toContainEqual({
      path: 'combat-constants.timing.combatDropoffSeconds',
      message: NUMBER_ERROR,
    });
    expect(parse(payloadWithTiming([])).errors).toContainEqual({
      path: 'combat-constants.timing',
      message: OBJECT_ERROR,
    });
  });

  it('rejects unknown timing keys instead of dropping them', () => {
    const { data, errors } = parse(
      payloadWithTiming({ ...CONTRACT_TIMING, extraDelaySeconds: 3 }),
    );

    expect(data).toBeUndefined();
    expect(errors).toContainEqual({
      path: 'combat-constants.timing.extraDelaySeconds',
      message: UNKNOWN_FIELD_ERROR,
    });
  });

  it('still accepts optional globalCooldown 0 and rejects negatives', () => {
    const zero = parse(payloadWithTiming({ globalCooldown: 0, combatDropoffSeconds: 10 }));
    expect(zero.errors).toEqual([]);
    expect(zero.data?.timing).toEqual({ globalCooldown: 0, combatDropoffSeconds: 10 });

    const negative = parse(payloadWithTiming({ globalCooldown: -1 }));
    expect(negative.data).toBeUndefined();
    expect(negative.errors).toContainEqual({
      path: 'combat-constants.timing.globalCooldown',
      message: MIN_0_NUMBER_ERROR,
    });
  });
});
