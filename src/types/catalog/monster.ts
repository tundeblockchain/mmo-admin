import type { CatalogData } from './common';
import type { DropTableId } from './dropTable';

export type MonsterId = string;

export interface MonsterDefinition {
  id: MonsterId;
  name: string;
  dropTableId: DropTableId;
  xpReward: number;
  moneyReward: number;
}

export type MonsterCatalogData = CatalogData<MonsterDefinition[]>;
