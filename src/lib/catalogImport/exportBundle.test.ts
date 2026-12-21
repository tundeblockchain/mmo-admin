import { describe, expect, it } from 'vitest';
import { emptyDraftStore } from '../../hooks/draftStore';
import {
  createDefaultClass,
  createDefaultDropTable,
  createDefaultMonster,
} from '../catalogDefaults';
import { buildCatalogBundle } from './exportBundle';

const vanguard = { ...createDefaultClass(), classId: 'vanguard' };
const rustbackDrops = { ...createDefaultDropTable(), id: 'rustback_drops' };
const rustbackBeetle = {
  ...createDefaultMonster(),
  id: 'rustback_beetle',
  dropTableId: 'rustback_drops',
};

describe('buildCatalogBundle', () => {
  it('exports draft data when present and published data otherwise', () => {
    const drafts = emptyDraftStore();
    drafts.class = {
      catalogType: 'class',
      sourceVersion: 2,
      isDirty: true,
      wasRestored: false,
      data: [vanguard],
    };

    const bundle = buildCatalogBundle({
      versionTag: 'combat-0.1.0',
      source: 'draft',
      drafts,
      published: {
        status: [
          {
            statusId: 'burn',
            displayName: 'Burn',
            description: '',
            category: 'dot',
            maxStacks: 1,
            dispellable: true,
            persistsThroughDeath: false,
            iconPath: '',
          },
        ],
      },
    });

    expect(bundle.versionTag).toBe('combat-0.1.0');
    expect(bundle.class).toEqual([expect.objectContaining({ classId: 'vanguard' })]);
    expect(bundle.status).toEqual([expect.objectContaining({ statusId: 'burn' })]);
  });

  it('keeps drop-table and dropTableId keys in exported JSON', () => {
    const drafts = emptyDraftStore();
    drafts['drop-table'] = {
      catalogType: 'drop-table',
      sourceVersion: 1,
      isDirty: true,
      wasRestored: false,
      data: [rustbackDrops],
    };
    drafts.monster = {
      catalogType: 'monster',
      sourceVersion: 1,
      isDirty: true,
      wasRestored: false,
      data: [rustbackBeetle],
    };

    const serialized = JSON.stringify(
      buildCatalogBundle({ source: 'draft', drafts, published: {} }),
    );
    const parsed = JSON.parse(serialized) as {
      'drop-table': Array<{ id: string }>;
      monster: Array<{ dropTableId: string }>;
    };

    expect(Object.keys(parsed)).toEqual(expect.arrayContaining(['drop-table', 'monster']));
    expect(serialized).toContain('"drop-table"');
    expect(serialized).toContain('"dropTableId"');
    expect(parsed['drop-table'][0].id).toBe('rustback_drops');
    expect(parsed.monster[0].dropTableId).toBe('rustback_drops');
  });
});
