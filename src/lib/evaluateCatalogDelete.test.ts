import { describe, expect, it } from 'vitest';
import { mockClassCatalog, mockSkillCatalog } from '../test/mocks/catalog-fixtures';
import {
  evaluateCatalogDelete,
  lastEntryDeleteMessage,
} from './evaluateCatalogDelete';
import { PUBLISHED_ITEM_DELETE_MESSAGE } from './catalogSchema';
import type { CatalogReadiness } from './catalogDependents';

const ready: CatalogReadiness = {
  class: true,
  skill: true,
  status: true,
  element: true,
  resonance: true,
  item: true,
  'drop-table': true,
  monster: true,
};

const snapshot = {
  class: mockClassCatalog.data,
  skill: mockSkillCatalog.data,
};

describe('evaluateCatalogDelete', () => {
  it('blocks deleting the last remaining entry', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'skill',
        draftLength: 1,
        entityId: 'vanguard_cleaving_strike',
        snapshot,
        ready,
      }),
    ).toEqual({
      status: 'last-entry',
      message: lastEntryDeleteMessage('skill'),
    });
  });

  it('blocks a class that skills still reference', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'class',
        draftLength: 2,
        entityId: 'vanguard',
        snapshot,
        ready,
      }),
    ).toEqual({
      status: 'blocked',
      dependents: [
        {
          catalogType: 'skill',
          id: 'vanguard_cleaving_strike',
          displayName: 'Cleaving Strike',
        },
      ],
    });
  });

  it('allows a class with no dependents once catalogs are ready', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'class',
        draftLength: 2,
        entityId: 'ranger',
        snapshot,
        ready,
      }),
    ).toEqual({ status: 'confirm' });
  });

  it('waits when required published catalogs have not loaded', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'class',
        draftLength: 2,
        entityId: 'ranger',
        snapshot,
        ready: { ...ready, skill: false },
      }),
    ).toEqual({ status: 'loading' });
  });

  it('uses a draft skill list instead of published dependents', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'class',
        draftLength: 2,
        entityId: 'vanguard',
        snapshot: { class: mockClassCatalog.data, skill: [] },
        ready,
      }),
    ).toEqual({ status: 'confirm' });
  });

  it('waits to evaluate item deletes until published items have loaded', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'item',
        draftLength: 2,
        entityId: 'draft_only',
        snapshot: {},
        ready,
        publishedItemsReady: false,
      }),
    ).toEqual({ status: 'loading' });
  });

  it('blocks deleting an item that exists in the latest published catalog', () => {
    expect(
      evaluateCatalogDelete({
        catalogType: 'item',
        draftLength: 2,
        entityId: 'iron_shard',
        snapshot: {},
        ready,
        publishedItemIds: new Set(['iron_shard']),
      }),
    ).toEqual({
      status: 'last-entry',
      message: PUBLISHED_ITEM_DELETE_MESSAGE,
    });
  });
});
