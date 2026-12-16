import { collectEntityIds, getEntityId, getIdValidationMessage } from '../catalogIds';
import {
  getCombatConstantsFieldErrors,
  getEntityFieldErrors,
  type CatalogFieldContext,
} from '../catalogValidation';
import { PUBLISHED_ITEMS_LOADING_ERROR } from '../catalogSchema';
import { CATALOG_TYPES } from '../draftKeys';
import { publishedItemStabilityErrors } from '../itemWireId';
import type {
  CatalogEntityData,
  CatalogType,
  CombatConstantsData,
  ItemDefinition,
} from '../../types/catalog';
import { parseCatalogBundle, parseCatalogJson } from './parseBundle';
import { collectCrossRefErrors } from './validateCrossRefs';
import type { BundleParseResult, CatalogBundle, FieldError } from './types';

export function validateCatalogBundle(
  value: unknown,
  context: CatalogFieldContext = {},
): BundleParseResult {
  const parsed = parseCatalogBundle(value);
  if (!parsed.ok) {
    return parsed;
  }
  return attachSemanticErrors(parsed.bundle, context);
}

export function validateCatalogJson(
  raw: string,
  context: CatalogFieldContext = {},
): BundleParseResult {
  const parsed = parseCatalogJson(raw);
  if (!parsed.ok) {
    return parsed;
  }
  return attachSemanticErrors(parsed.bundle, context);
}

function attachSemanticErrors(
  bundle: CatalogBundle,
  context: CatalogFieldContext,
): BundleParseResult {
  const errors: FieldError[] = [
    ...collectFieldErrors(bundle, context),
    ...collectCrossRefErrors(bundle),
    ...collectPublishedItemErrors(bundle, context),
  ];
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, bundle };
}

function collectPublishedItemErrors(
  bundle: CatalogBundle,
  context: CatalogFieldContext,
): FieldError[] {
  if (bundle.item === undefined) {
    return [];
  }
  if (context.publishedItemsReady === false) {
    return [{ path: 'item', message: PUBLISHED_ITEMS_LOADING_ERROR }];
  }
  if (!context.publishedItems) {
    return [];
  }
  return publishedItemStabilityErrors(bundle.item, context.publishedItems).map((message) => ({
    path: 'item',
    message,
  }));
}

function collectFieldErrors(
  bundle: CatalogBundle,
  importContext: CatalogFieldContext,
): FieldError[] {
  const errors: FieldError[] = [];
  for (const catalogType of CATALOG_TYPES) {
    const data = bundle[catalogType];
    if (data === undefined) {
      continue;
    }
    errors.push(...fieldErrorsForType(data, catalogType, importContext));
  }
  return errors;
}

function fieldErrorsForType(
  data: CatalogEntityData,
  catalogType: CatalogType,
  importContext: CatalogFieldContext,
): FieldError[] {
  if (catalogType === 'combat-constants') {
    return Object.entries(getCombatConstantsFieldErrors(data as CombatConstantsData)).map(
      ([path, message]) => ({ path: `combat-constants.${path}`, message }),
    );
  }

  const items = data as unknown[];
  const ids = collectEntityIds(data, catalogType);
  const context =
    catalogType === 'item'
      ? { siblingItems: items as ItemDefinition[], publishedItems: importContext.publishedItems }
      : {};
  const errors: FieldError[] = [];
  items.forEach((entity, index) => {
    const idMessage = getIdValidationMessage(getEntityId(entity, catalogType), ids);
    if (idMessage) {
      errors.push({ path: `${catalogType}.${index}`, message: idMessage });
    }
    Object.entries(getEntityFieldErrors(entity, catalogType, context)).forEach(
      ([path, message]) => {
        errors.push({ path: `${catalogType}.${index}.${path}`, message });
      },
    );
  });
  return errors;
}
