import { describe, expect, it } from 'vitest';
import { ENUM_ERROR, STRING_ERROR } from '../catalogSchema';
import { parseItemDefinition } from './parseLoot';
import type { FieldError } from './types';

const baseItem = {
  id: 'iron_shard',
  wireId: 1,
  name: 'Iron Shard',
  iconRef: 'icons/items/iron_shard.png',
  stackSize: 99,
  rarity: 'common',
};

function parse(value: unknown): { item: ReturnType<typeof parseItemDefinition>; errors: FieldError[] } {
  const errors: FieldError[] = [];
  return { item: parseItemDefinition(value, 'item.0', errors), errors };
}

describe('parseItemDefinition weaponType', () => {
  it('loads older items that omit weaponType unchanged', () => {
    const { item, errors } = parse(baseItem);

    expect(errors).toEqual([]);
    expect(item).toEqual(baseItem);
    expect(item?.weaponType).toBeUndefined();
  });

  it('keeps none, 1h, and 2h when present', () => {
    expect(parse({ ...baseItem, weaponType: 'none' }).item?.weaponType).toBe('none');
    expect(parse({ ...baseItem, weaponType: '1h' }).item?.weaponType).toBe('1h');
    expect(parse({ ...baseItem, weaponType: '2h' }).item?.weaponType).toBe('2h');
  });

  it('rejects an invalid weaponType', () => {
    const { item, errors } = parse({ ...baseItem, weaponType: 'polearm' });

    expect(item).toBeUndefined();
    expect(errors).toContainEqual({ path: 'item.0.weaponType', message: ENUM_ERROR });
  });

  it('rejects a numeric weaponType', () => {
    const { item, errors } = parse({ ...baseItem, weaponType: 1 });

    expect(item).toBeUndefined();
    expect(errors).toContainEqual({ path: 'item.0.weaponType', message: STRING_ERROR });
  });
});
