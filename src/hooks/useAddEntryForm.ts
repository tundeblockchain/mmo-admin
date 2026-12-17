import { useCallback, useState } from 'react';
import {
  addEntryHasErrors,
  buildAddEntry,
  initialAddEntryValues,
  validateAddEntryValues,
  type AddEntryEntity,
  type AddEntryValue,
  type AddEntryValues,
} from '../lib/addEntry';
import type { CatalogFieldContext } from '../lib/catalogValidation';
import type { CatalogType } from '../types/catalog';

interface UseAddEntryFormResult {
  values: AddEntryValues;
  setField: (key: string, value: AddEntryValue) => void;
  errors: ReturnType<typeof validateAddEntryValues>;
  canSubmit: boolean;
  submit: () => AddEntryEntity | null;
}

export function useAddEntryForm(
  catalogType: CatalogType,
  existingIds: string[],
  initialOverrides?: AddEntryValues,
  fieldContext: CatalogFieldContext = {},
): UseAddEntryFormResult {
  const [values, setValues] = useState<AddEntryValues>(() => ({
    ...initialAddEntryValues(catalogType),
    ...initialOverrides,
  }));
  const errors = validateAddEntryValues(catalogType, values, existingIds, fieldContext);
  const canSubmit = !addEntryHasErrors(catalogType, values, existingIds, fieldContext);

  const setField = useCallback((key: string, value: AddEntryValue) => {
    setValues((current) => ({ ...current, [key]: value }));
  }, []);

  const submit = useCallback((): AddEntryEntity | null => {
    if (addEntryHasErrors(catalogType, values, existingIds, fieldContext)) {
      return null;
    }
    return buildAddEntry(catalogType, values) as AddEntryEntity;
  }, [catalogType, existingIds, fieldContext, values]);

  return { values, setField, errors, canSubmit, submit };
}
