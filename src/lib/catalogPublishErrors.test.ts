import { describe, expect, it } from 'vitest';
import { ApiError } from './errors';
import {
  fieldErrorsFromPublishError,
  formErrorFromPublishError,
  parseCatalogPublishError,
} from './catalogPublishErrors';

describe('catalogPublishErrors', () => {
  it('maps indexed item and drop-table entry fields from server 400 text', () => {
    expect(
      parseCatalogPublishError('item[0].wireId 3 is duplicated'),
    ).toEqual({
      catalogType: 'item',
      entityIndex: 0,
      fieldPath: 'wireId',
      formMessage: 'item[0].wireId 3 is duplicated',
    });
    expect(
      parseCatalogPublishError(
        'drop-table[1].entries[2].itemId "missing" is not in the latest published item catalog',
      ),
    ).toEqual({
      catalogType: 'drop-table',
      entityIndex: 1,
      fieldPath: 'entries.2.itemId',
      formMessage:
        'drop-table[1].entries[2].itemId "missing" is not in the latest published item catalog',
    });
  });

  it('maps sticky item id messages onto wireId for either quoted item', () => {
    expect(
      parseCatalogPublishError(
        'item "iron_shard" was published with wireId 1 and cannot change to wireId 9',
      ),
    ).toEqual({
      catalogType: 'item',
      itemIds: ['iron_shard'],
      fieldPath: 'wireId',
      formMessage:
        'item "iron_shard" was published with wireId 1 and cannot change to wireId 9',
    });
    expect(
      parseCatalogPublishError(
        'wireId 1 was published for item "iron_shard" and cannot be reused for item "copper_coil"',
      ).itemIds,
    ).toEqual(['iron_shard', 'copper_coil']);
  });

  it('attaches mapped 400s to the selected entity field and otherwise uses form-level copy', () => {
    const indexed = new ApiError('item[0].stackSize must be an integer >= 1', 400);
    expect(fieldErrorsFromPublishError(indexed, 0, 'iron_shard')).toEqual({
      stackSize: 'item[0].stackSize must be an integer >= 1',
    });
    expect(formErrorFromPublishError(indexed, 0, 'iron_shard')).toBeNull();
    expect(formErrorFromPublishError(indexed, 1, 'copper_coil')).toBeNull();

    const unknown = new ApiError('no published item catalog', 400);
    expect(fieldErrorsFromPublishError(unknown, 0, 'iron_shard')).toEqual({});
    expect(formErrorFromPublishError(unknown, 0, 'iron_shard')).toBe(
      'no published item catalog',
    );
  });

  it('ignores non-400 errors', () => {
    const conflict = new ApiError('version exists', 409);
    expect(fieldErrorsFromPublishError(conflict, 0, 'iron_shard')).toEqual({});
    expect(formErrorFromPublishError(conflict, 0, 'iron_shard')).toBeNull();
  });
});
