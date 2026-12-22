import type {
  CatalogVersionList,
  LatestVersions,
  StatusCatalogData,
  ElementCatalogData,
  ResonanceCatalogData,
  CombatConstantsCatalogData,
  ItemCatalogData,
  DropTableCatalogData,
  MonsterCatalogData,
} from '../../types/catalog';

export { mockClassCatalog, mockSkillCatalog } from './catalog-class-skill-fixtures';

export const mockVersionList: CatalogVersionList = {
  versions: [
    { catalogType: 'class', version: 2, status: 'published', publishedAt: '2024-06-15T10:30:00.000Z' },
    { catalogType: 'class', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'skill', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'combat-constants', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'status', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'element', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'resonance', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'item', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'drop-table', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
    { catalogType: 'monster', version: 1, status: 'published', publishedAt: '2024-06-01T00:00:00.000Z' },
  ],
};

export const mockLatestVersions: LatestVersions = {
  versions: {
    class: 2,
    skill: 1,
    'combat-constants': 1,
    status: 1,
    element: 1,
    resonance: 1,
    item: 1,
    'drop-table': 1,
    monster: 1,
  },
  timestamp: '2024-06-15T10:30:00.000Z',
};

export const mockItemCatalog: ItemCatalogData = {
  catalogType: 'item',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: [
    {
      id: 'iron_shard',
      wireId: 1,
      name: 'Iron Shard',
      iconRef: 'icons/items/iron_shard.png',
      stackSize: 99,
      rarity: 'common',
    },
    {
      id: 'copper_coil',
      wireId: 2,
      name: 'Copper Coil',
      iconRef: 'icons/items/copper_coil.png',
      stackSize: 50,
      rarity: 'uncommon',
    },
  ],
};

export const mockDropTableCatalog: DropTableCatalogData = {
  catalogType: 'drop-table',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: [
    {
      id: 'rustback_drops',
      entries: [
        { itemId: 'iron_shard', chance: 0.8, minQuantity: 1, maxQuantity: 3 },
        { itemId: 'copper_coil', chance: 0.15, minQuantity: 1, maxQuantity: 1 },
      ],
    },
  ],
};

export const mockMonsterCatalog: MonsterCatalogData = {
  catalogType: 'monster',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: [
    {
      id: 'rustback_beetle',
      name: 'Rustback Beetle',
      dropTableId: 'rustback_drops',
      xpReward: 25,
      moneyReward: 5,
    },
  ],
};

export const mockStatusCatalog: StatusCatalogData = {
  catalogType: 'status',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: [
    {
      statusId: 'flame',
      displayName: 'Flame',
      description: 'Burning from fire damage.',
      category: 'dot',
      maxStacks: 3,
      dispellable: true,
      persistsThroughDeath: false,
      iconPath: 'icons/statuses/flame.png',
    },
  ],
};

export const mockElementCatalog: ElementCatalogData = {
  catalogType: 'element',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: [
    {
      elementId: 'fire',
      displayName: 'Fire',
      color: '#FF4500',
      strongAgainst: { ice: 1.25, nature: 1.25 },
      weakAgainst: { fire: 0.5 },
    },
  ],
};

export const mockResonanceCatalog: ResonanceCatalogData = {
  catalogType: 'resonance',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: [
    {
      resonanceId: 'valor',
      displayName: 'Valor',
      description: 'The resonance of the Vanguard.',
      partyBonus: [
        { stat: 'hp', bonusPercent: 0.1 },
        { stat: 'armor', bonusPercent: 0.08 },
      ],
    },
  ],
};

export const mockCombatConstantsCatalog: CombatConstantsCatalogData = {
  catalogType: 'combat-constants',
  version: 1,
  status: 'published',
  createdAt: '2024-06-01T00:00:00.000Z',
  createdBy: 'test-user',
  data: {
    powerScaling: {
      physicalPower: { strengthMultiplier: 2, levelMultiplier: 1.5 },
      spellPower: { intellectMultiplier: 2, levelMultiplier: 1 },
      techPower: { techMultiplier: 2, levelMultiplier: 1 },
      devicePower: { techDivisor: 100 },
    },
    critical: {
      baseCritChance: 0.05,
      critChance: { luckConstant: 500, maxLuckCritBonus: 0.3 },
      procChance: { luckDivisor: 500 },
      criticalDamageMultiplier: 1.5,
    },
    defense: {
      defenseConstant: { baseConstant: 200, levelMultiplier: 15 },
      armorReductionPerPoint: 0.001,
      maxArmorReduction: 0.75,
      blockDamageReduction: 0.5,
    },
    statCaps: {
      softCap: 100,
      hardCap: 150,
      softCapPenalty: 0.5,
    },
    dodge: {
      baseDodgeChance: 0.02,
      maxDodgeChance: 0.4,
    },
    timing: {
      globalCooldown: 0.75,
      outOfCombatHpRegen: 0.05,
      outOfCombatResourceRegen: 0.1,
      combatDropoffSeconds: 10,
    },
  },
};
