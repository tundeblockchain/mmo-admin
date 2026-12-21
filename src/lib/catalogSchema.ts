export const CLASS_IDS = [
  'vanguard',
  'ranger',
  'arcanist',
  'machinist',
  'warden',
  'shade',
] as const;

export const PRIMARY_RESOURCES = [
  'resolve',
  'focus',
  'mana',
  'charge',
  'radiance',
  'momentum',
] as const;

export const RESOURCE_IDS = [...PRIMARY_RESOURCES, 'judgement'] as const;

export const SECONDARY_RESOURCES = ['judgement'] as const;

export const RESONANCE_IDS = [
  'valor',
  'precision',
  'arcana',
  'innovation',
  'sanctuary',
  'subterfuge',
] as const;

export const CLASS_ROLES = ['tank', 'healer', 'dps', 'support'] as const;

export const SKILL_KINDS = ['active', 'passive', 'reaction'] as const;

export const SKILL_EFFECTS = ['damage', 'heal'] as const;

export const DEFAULT_SKILL_EFFECT = 'damage' as const;

export const ELEMENT_IDS = [
  'physical',
  'fire',
  'ice',
  'lightning',
  'arcane',
  'nature',
  'shadow',
  'radiant',
] as const;

export const SCALING_STATS = [
  'attackPower',
  'spellPower',
  'techPower',
  'devicePower',
  'healingPower',
  'maxHp',
  'missingHp',
  'missingHpPercent',
  'armor',
  'level',
  'strength',
  'finesse',
  'vitality',
  'intellect',
  'precision',
  'luck',
  'tech',
] as const;

export const ACTIVE_PHASE_TYPES = [
  'standard',
  'hold',
  'stance',
  'reaction',
  'deploy',
  'buff',
  'summon',
  'channel',
] as const;

export const SKILL_CONDITIONS = [
  'marked',
  'below_hp_threshold',
  'above_hp_threshold',
  'perfect_timing',
  'flanking',
  'stealthed',
  'boss_target',
] as const;

export const STATUS_CATEGORIES = ['buff', 'debuff', 'dot', 'hot', 'control'] as const;

export { ITEM_RARITIES, WEAPON_TYPES } from '../types/catalog/item';
export { WEAPON_VARIANT_KEYS, SKILL_DISPLACEMENT_KINDS } from '../types/catalog/skill';
export const MIN_ITEM_WIRE_ID = 1;
export const MAX_ITEM_WIRE_ID = 2147483647;

export const LOOT_PUBLISH_ORDER_HINT =
  'Publish order: items, then loot-tables, then monsters. Cross-references are checked against the latest published catalogs.';

export const INTEGER_ERROR = 'Must be an integer';
export const NUMBER_ERROR = 'Must be a number';
export const REQUIRED_ERROR = 'This field is required';
export const ENUM_ERROR = 'Select a valid value';
export const HEX_COLOR_ERROR = 'Color must be a hex value (e.g. #FF4500)';
export const RANGE_0_1_ERROR = 'Must be between 0 and 1';
export const STRING_ERROR = 'Must be a string';
export const BOOLEAN_ERROR = 'Must be a boolean';
export const ARRAY_ERROR = 'Must be an array';
export const OBJECT_ERROR = 'Must be an object';
export const UNKNOWN_REF_ERROR = 'Referenced id does not exist';
export const MIN_1_INTEGER_ERROR = 'Must be an integer of at least 1';
export const MIN_0_INTEGER_ERROR = 'Must be an integer of at least 0';
export const MIN_0_NUMBER_ERROR = 'Must be a number of at least 0';
export const DISPLACEMENT_DISTANCE_ERROR = 'Must be greater than 0 and at most 30';
export const DISPLACEMENT_DURATION_ERROR = 'Must be an integer from 1 to 5000';
export const UNKNOWN_VARIANT_KEY_ERROR = 'Unknown weapon variant key';
export const UNKNOWN_FIELD_ERROR = 'Unknown field';
export const EMPTY_STRING_ERROR = 'Must be a non-empty string';
export const MAX_LT_MIN_ERROR = 'Must be greater than or equal to min quantity';
export const WIRE_ID_RANGE_ERROR = `Must be an integer from 1 to ${MAX_ITEM_WIRE_ID}`;
export const WIRE_ID_DUPLICATE_ERROR = 'wireId must be unique in this catalog';
export const WIRE_ID_REUSED_ERROR = 'This wireId is already published on another item';
export const WIRE_ID_LOCKED_ERROR = 'Published wireId cannot be changed';
export const PUBLISHED_ITEM_DELETE_MESSAGE = 'Published items cannot be removed';
export const PUBLISHED_ITEM_ID_LOCKED_HELPER = 'Published item ID cannot be changed.';
export const PUBLISHED_ITEMS_LOADING_ERROR = 'Latest published items have not loaded yet.';
export const EMPTY_CATALOG_JSON_ERROR = 'Catalog JSON must include at least one catalog type';
export const EMPTY_LIST_PUBLISH_MESSAGE =
  'Empty list arrays cannot be published. The server returns 400.';

export const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
