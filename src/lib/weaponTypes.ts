import type { ItemDefinition, WeaponType } from '../types/catalog';
import { WEAPON_TYPES } from './catalogSchema';

export const DEFAULT_WEAPON_TYPE: WeaponType = 'none';

export const WEAPON_TYPE_LABELS: Record<WeaponType, string> = {
  none: 'None',
  '1h': 'One-handed',
  '2h': 'Two-handed',
};

export function resolveWeaponType(weaponType: WeaponType | undefined): WeaponType {
  return weaponType ?? DEFAULT_WEAPON_TYPE;
}

export function withWeaponType(item: ItemDefinition, weaponType: WeaponType): ItemDefinition {
  if (weaponType === DEFAULT_WEAPON_TYPE) {
    const { weaponType: _omitted, ...rest } = item;
    return rest;
  }
  return { ...item, weaponType };
}

export function isWeaponType(value: string): value is WeaponType {
  return (WEAPON_TYPES as readonly string[]).includes(value);
}
