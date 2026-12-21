import { describe, expect, it } from 'vitest';
import { createDefaultItem } from './catalogDefaults';
import { resolveWeaponType, withWeaponType } from './weaponTypes';

describe('weaponTypes', () => {
  it('treats a missing weaponType as none', () => {
    expect(resolveWeaponType(undefined)).toBe('none');
    expect(resolveWeaponType('1h')).toBe('1h');
  });

  it('omits none and writes 1h or 2h', () => {
    const item = { ...createDefaultItem(), id: 'iron_shard', weaponType: '1h' as const };

    expect(withWeaponType(item, 'none').weaponType).toBeUndefined();
    expect(withWeaponType(item, '2h').weaponType).toBe('2h');
  });
});
