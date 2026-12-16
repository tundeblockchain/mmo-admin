import type { CatalogData } from './common';
import type { ItemId } from './item';

export type DropTableId = string;

export interface DropTableEntry {
  itemId: ItemId;
  chance: number;
  minQuantity: number;
  maxQuantity: number;
}

export interface DropTableDefinition {
  id: DropTableId;
  entries: DropTableEntry[];
}

export type DropTableCatalogData = CatalogData<DropTableDefinition[]>;
