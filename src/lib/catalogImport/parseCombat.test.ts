import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NUMBER_ERROR } from '../catalogSchema';
import { createDefaultCombatConstants } from '../catalogDefaults';
import { parseCatalogJson } from './parseBundle';
import { parseCombatConstants } from './parseCombat';
import type { FieldError } from './types';

const seedPath = resolve(process.cwd(), 'seed/combat-0.1.0.json');

function parse(value: unknown): {
  data: ReturnType<typeof parseCombatConstants>;
  errors: FieldError[];
} {
  const errors: FieldError[] = [];
  return { data: parseCombatConstants(value, 'combat-constants', errors), errors };
}

describe('parseCombatConstants timing.globalCooldown', () => {
  it('keeps the seeded 0.75 value from Import JSON', () => {
    const result = parseCatalogJson(readFileSync(seedPath, 'utf8'));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.bundle['combat-constants']?.timing?.globalCooldown).toBe(0.75);
    }
  });

  it('round-trips 0 and omits a missing field', () => {
    const withZero = parse({
      ...createDefaultCombatConstants(),
      timing: { globalCooldown: 0 },
    });
    expect(withZero.errors).toEqual([]);
    expect(withZero.data?.timing).toEqual({ globalCooldown: 0 });

    const omitted = parse(createDefaultCombatConstants());
    expect(omitted.errors).toEqual([]);
    expect(omitted.data?.timing).toBeUndefined();
  });

  it('preserves a finite decimal on parse', () => {
    const { data, errors } = parse({
      ...createDefaultCombatConstants(),
      timing: { globalCooldown: 0.5 },
    });

    expect(errors).toEqual([]);
    expect(data?.timing?.globalCooldown).toBe(0.5);
  });

  it('rejects a non-finite import value', () => {
    const { data, errors } = parse({
      ...createDefaultCombatConstants(),
      timing: { globalCooldown: Number.NaN },
    });

    expect(errors).toContainEqual({
      path: 'combat-constants.timing.globalCooldown',
      message: NUMBER_ERROR,
    });
    expect(data?.timing?.globalCooldown).toBeUndefined();
  });
});
