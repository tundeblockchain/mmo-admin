import { describe, expect, it } from 'vitest';
import { compactWeaponVariants, replaceVariant, setVariantEnabled } from './weaponVariants';

describe('weaponVariants', () => {
  it('omits weaponVariants when no keys remain', () => {
    expect(compactWeaponVariants(undefined)).toBeUndefined();
    expect(compactWeaponVariants({})).toBeUndefined();
    expect(setVariantEnabled({ '1h': { animationKey: 'a' } }, '1h', false)).toBeUndefined();
  });

  it('keeps an enabled empty variant and omits empty animation keys', () => {
    expect(setVariantEnabled(undefined, '1h', true)).toEqual({ '1h': {} });
    expect(
      replaceVariant(undefined, '2h', { animationKey: '  ', damageMultiplier: 1.5 }),
    ).toEqual({ '2h': { damageMultiplier: 1.5 } });
  });

  it('omits empty timing and keeps a partial timing override', () => {
    expect(replaceVariant(undefined, '1h', { timing: {} })).toEqual({ '1h': {} });
    expect(replaceVariant(undefined, '1h', { timing: { activeMs: 250 } })).toEqual({
      '1h': { timing: { activeMs: 250 } },
    });
  });
});
