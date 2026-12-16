import type { CatalogType } from '../types/catalog';

export function formatCatalogType(type: CatalogType): string {
  switch (type) {
    case 'combat-constants':
      return 'Combat Constants';
    case 'drop-table':
      return 'Drop Table';
    default:
      return type.charAt(0).toUpperCase() + type.slice(1);
  }
}

export function entityKindLabel(type: CatalogType): string {
  switch (type) {
    case 'class':
      return 'class';
    case 'skill':
      return 'skill';
    case 'status':
      return 'status';
    case 'element':
      return 'element';
    case 'resonance':
      return 'resonance';
    case 'item':
      return 'item';
    case 'drop-table':
      return 'drop table';
    case 'monster':
      return 'monster';
    case 'combat-constants':
      return 'combat constants';
  }
}
