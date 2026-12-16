import type { CatalogData } from './common';

export const ITEM_RARITIES = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
] as const;

export type ItemRarity = (typeof ITEM_RARITIES)[number];

export type ItemId = string;

export interface ItemDefinition {
  id: ItemId;
  wireId: number;
  name: string;
  iconRef: string;
  stackSize: number;
  rarity: ItemRarity;
}

export type ItemCatalogData = CatalogData<ItemDefinition[]>;
