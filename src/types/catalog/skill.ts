import type { CatalogData } from './common';
import type { ClassId } from './class';

export type ScalingStat =
  | 'attackPower'
  | 'spellPower'
  | 'techPower'
  | 'devicePower'
  | 'healingPower'
  | 'maxHp'
  | 'missingHp'
  | 'missingHpPercent'
  | 'armor'
  | 'level'
  | 'strength'
  | 'finesse'
  | 'vitality'
  | 'intellect'
  | 'precision'
  | 'luck'
  | 'tech';

export interface ScalingVector {
  stat: ScalingStat;
  coefficient: number;
}

export type ElementId = string;

export type ActivePhaseType =
  | 'standard'
  | 'hold'
  | 'stance'
  | 'reaction'
  | 'deploy'
  | 'buff'
  | 'summon'
  | 'channel';

export type SkillCondition =
  | 'marked'
  | 'below_hp_threshold'
  | 'above_hp_threshold'
  | 'perfect_timing'
  | 'flanking'
  | 'stealthed'
  | 'boss_target';

export interface PerStackCoefficients {
  basePowerPerStack: number[];
}

export interface SkillConditional {
  condition: SkillCondition;
  threshold?: number;
  basePower?: number;
  damageMultiplier?: number;
}

export interface SkillCoefficients {
  basePower: number;
  scaling: ScalingVector[];
  element?: ElementId;
  appliesStatus?: string;
  effectDuration?: number;
  perStack?: PerStackCoefficients;
  conditionals?: SkillConditional[];
}

export interface SkillTiming {
  castMs: number;
  activeMs: number;
  recoveryMs: number;
  activePhaseType?: ActivePhaseType;
}

export interface StaggerCoefficients {
  staggerPower: number;
  canStagger: boolean;
  staggerResist?: number;
  perStackStagger?: number;
  staggerPerHit?: number;
  bonusStagger?: {
    condition: string;
    value: number;
  };
  statusBuildup?: {
    status: string;
    value: number;
  };
}

export interface ResourceEffect {
  resourceId: string;
  amount: number;
  isPercentOfMax: boolean;
  perTargetBonus?: number;
}

export interface PvPMultipliers {
  damageMultiplier?: number;
  healingMultiplier?: number;
  durationMultiplier?: number;
  durationSeconds?: number;
  cooldownMultiplier?: number;
  cooldownSeconds?: number;
  staggerMultiplier?: number;
  resourceOverride?: {
    resourceId: string;
    amount: number;
  };
  maxTargets?: number;
  maxHitsPerTarget?: number;
  effectOverrides?: Record<string, number>;
}

export type SkillKind = 'active' | 'passive' | 'reaction';

export type SkillEffect = 'damage' | 'heal';

/** Mirrors MMO-Infrastructure `lib/game-metadata/models/skill.ts` (main ffc67b9). */
export const WEAPON_VARIANT_KEYS = ['1h', '2h'] as const;

export type WeaponVariantKey = (typeof WEAPON_VARIANT_KEYS)[number];

export const SKILL_DISPLACEMENT_KINDS = ['dash', 'leap'] as const;

export type SkillDisplacementKind = (typeof SKILL_DISPLACEMENT_KINDS)[number];

export interface SkillWeaponDisplacement {
  kind: SkillDisplacementKind;
  maxDistance: number;
  durationMs: number;
}

export interface SkillWeaponVariantTiming {
  castMs?: number;
  activeMs?: number;
  recoveryMs?: number;
}

export interface SkillWeaponVariant {
  damageMultiplier?: number;
  timing?: SkillWeaponVariantTiming;
  range?: number;
  animationKey?: string;
  displacement?: SkillWeaponDisplacement;
}

export interface SkillWeaponVariants {
  '1h'?: SkillWeaponVariant;
  '2h'?: SkillWeaponVariant;
}

export interface SkillDefinition {
  skillId: string;
  classId: ClassId;
  displayName: string;
  description: string;
  kind: SkillKind;
  /** Optional so older published catalog versions still load. */
  effect?: SkillEffect;
  resourceId: string | null;
  resourceCost: number;
  resourceEffects?: ResourceEffect[];
  cooldownSeconds: number;
  internalCooldownSeconds?: number;
  charges: number;
  chargeRechargeSeconds: number;
  castTimeSeconds: number;
  castableWhileMoving: boolean;
  range: number;
  coefficients: SkillCoefficients;
  timing?: SkillTiming;
  stagger?: StaggerCoefficients;
  pvpMultipliers?: PvPMultipliers;
  antiDeathDurationSeconds?: number;
  exhaustedDurationSeconds?: number;
  /** Optional so older published catalog versions still load. */
  weaponVariants?: SkillWeaponVariants;
  unlockLevel: number;
  iconPath: string;
}

export type SkillCatalogData = CatalogData<SkillDefinition[]>;
