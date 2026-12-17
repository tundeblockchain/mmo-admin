import { describe, expect, it } from 'vitest';
import { entityKindLabel, formatCatalogType } from './catalogLabels';

describe('formatCatalogType', () => {
  it('title-cases standard catalog types', () => {
    expect(formatCatalogType('class')).toBe('Class');
    expect(formatCatalogType('skill')).toBe('Skill');
  });

  it('formats combat-constants as Combat Constants', () => {
    expect(formatCatalogType('combat-constants')).toBe('Combat Constants');
  });

  it('formats drop-table as Drop Table', () => {
    expect(formatCatalogType('drop-table')).toBe('Drop Table');
    expect(formatCatalogType('item')).toBe('Item');
    expect(formatCatalogType('monster')).toBe('Monster');
  });
});

describe('entityKindLabel', () => {
  it('returns the singular kind used in delete copy', () => {
    expect(entityKindLabel('class')).toBe('class');
    expect(entityKindLabel('combat-constants')).toBe('combat constants');
    expect(entityKindLabel('drop-table')).toBe('drop table');
    expect(entityKindLabel('item')).toBe('item');
    expect(entityKindLabel('monster')).toBe('monster');
  });
});
