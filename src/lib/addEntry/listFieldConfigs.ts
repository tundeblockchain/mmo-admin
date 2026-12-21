import {
  CLASS_ROLES,
  ITEM_RARITIES,
  PRIMARY_RESOURCES,
  SKILL_KINDS,
  STATUS_CATEGORIES,
} from '../catalogSchema';
import type { AddEntryConfig } from './types';

export const CLASS_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'class',
  title: 'Add Class',
  entityLabel: 'Class',
  fields: [
    {
      key: 'classId',
      label: 'Class ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this class (e.g. vanguard).',
    },
    { key: 'displayName', label: 'Display Name', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea' },
    {
      key: 'primaryResource',
      label: 'Primary Resource',
      kind: 'select',
      options: PRIMARY_RESOURCES,
    },
    { key: 'resonance', label: 'Resonance', kind: 'catalog-select', catalogType: 'resonance' },
    { key: 'roles', label: 'Roles', kind: 'multiselect', options: CLASS_ROLES },
  ],
};

export const SKILL_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'skill',
  title: 'Add Skill',
  entityLabel: 'Skill',
  fields: [
    {
      key: 'skillId',
      label: 'Skill ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this skill (e.g. vanguard_cleaving_strike).',
    },
    { key: 'displayName', label: 'Display Name', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea' },
    {
      key: 'classId',
      label: 'Class',
      kind: 'catalog-select',
      catalogType: 'class',
      required: true,
    },
    { key: 'kind', label: 'Kind', kind: 'select', options: SKILL_KINDS },
  ],
};

export const STATUS_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'status',
  title: 'Add Status',
  entityLabel: 'Status',
  fields: [
    {
      key: 'statusId',
      label: 'Status ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this status (e.g. flame).',
    },
    { key: 'displayName', label: 'Display Name', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea' },
    { key: 'category', label: 'Category', kind: 'select', options: STATUS_CATEGORIES },
    { key: 'maxStacks', label: 'Max Stacks', kind: 'number', step: 1 },
  ],
};

export const ELEMENT_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'element',
  title: 'Add Element',
  entityLabel: 'Element',
  fields: [
    {
      key: 'elementId',
      label: 'Element ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this element (e.g. fire).',
    },
    { key: 'displayName', label: 'Display Name', kind: 'text' },
    {
      key: 'color',
      label: 'Color (hex)',
      kind: 'hex',
      helperText: 'Color must be a hex value (e.g. #FF4500).',
    },
  ],
};

export const RESONANCE_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'resonance',
  title: 'Add Resonance',
  entityLabel: 'Resonance',
  fields: [
    {
      key: 'resonanceId',
      label: 'Resonance ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this resonance (e.g. valor).',
    },
    { key: 'displayName', label: 'Display Name', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea' },
  ],
};

export const ITEM_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'item',
  title: 'Add Item',
  entityLabel: 'Item',
  fields: [
    {
      key: 'id',
      label: 'Item ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this item (e.g. iron_shard).',
    },
    { key: 'name', label: 'Name', kind: 'text', required: true },
    {
      key: 'wireId',
      label: 'Wire ID',
      kind: 'number',
      step: 1,
      helperText: 'Integer 1..2147483647 used on the game wire. Suggested next free value is filled in.',
    },
    { key: 'iconRef', label: 'Icon Ref', kind: 'text', required: true },
    { key: 'stackSize', label: 'Stack Size', kind: 'number', step: 1 },
    { key: 'rarity', label: 'Rarity', kind: 'select', options: ITEM_RARITIES },
  ],
};

export const DROP_TABLE_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'drop-table',
  title: 'Add Loot Table',
  entityLabel: 'Loot Table',
  fields: [
    {
      key: 'id',
      label: 'Loot Table ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this loot table (e.g. rustback_drops).',
    },
  ],
};

export const MONSTER_ADD_ENTRY_CONFIG: AddEntryConfig = {
  catalogType: 'monster',
  title: 'Add Monster',
  entityLabel: 'Monster',
  fields: [
    {
      key: 'id',
      label: 'Monster ID',
      kind: 'text',
      required: true,
      idField: true,
      helperText: 'Unique identifier for this monster (e.g. rustback_beetle).',
    },
    { key: 'name', label: 'Name', kind: 'text', required: true },
    {
      key: 'dropTableId',
      label: 'Loot table',
      kind: 'catalog-select',
      catalogType: 'drop-table',
      required: true,
      includeDraft: false,
    },
    { key: 'xpReward', label: 'XP Reward', kind: 'number', step: 1 },
    { key: 'moneyReward', label: 'Money Reward', kind: 'number', step: 1 },
  ],
};
