import type { CatalogData } from './common';

export const ITEM_RARITIES = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
] as const;

export type ItemRarity = (typeof ITEM_RARITIES)[number];

/** Mirrors MMO-Infrastructure `lib/game-metadata/models/item.ts` (main ffc67b9). */
export const WEAPON_TYPES = ['none', '1h', '2h'] as const;

export type WeaponType = (typeof WEAPON_TYPES)[number];

export type ItemId = string;

export interface ItemDefinition {
  id: ItemId;
  wireId: number;
  name: string;
  iconRef: string;
  stackSize: number;
  rarity: ItemRarity;
  /** Optional so older published catalog versions still load. Missing key is "none". */
  weaponType?: WeaponType;
}

export type ItemCatalogData = CatalogData<ItemDefinition[]>;
