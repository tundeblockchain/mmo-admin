import { useCallback } from 'react';
import { Alert, Grid, TextField } from '@mui/material';
import {
  ITEM_RARITIES,
  MAX_ITEM_WIRE_ID,
  PUBLISHED_ITEM_ID_LOCKED_HELPER,
  WEAPON_TYPES,
} from '../../lib/catalogSchema';
import { isItemIdentityLocked, nextFreeWireId } from '../../lib/itemWireId';
import type { FieldErrors } from '../../lib/catalogValidation';
import type { ItemDefinition, ItemRarity, WeaponType } from '../../types/catalog';
import { resolveWeaponType, WEAPON_TYPE_LABELS, withWeaponType } from '../../lib/weaponTypes';
import {
  CatalogEditorLayout,
  DraftIntegerField,
  IdentityFields,
  SelectField,
} from '../form';

interface ItemEditorProps {
  itemData: ItemDefinition;
  onUpdate: (updated: ItemDefinition) => void;
  idError?: string | null;
  fieldErrors?: FieldErrors;
  siblingItems?: readonly ItemDefinition[];
  publishedItems?: readonly ItemDefinition[];
  publishedItemsReady?: boolean;
  formError?: string | null;
}

export function ItemEditor({
  itemData,
  onUpdate,
  idError = null,
  fieldErrors = {},
  siblingItems = [],
  publishedItems = [],
  publishedItemsReady = true,
  formError = null,
}: ItemEditorProps) {
  const identityLocked = isItemIdentityLocked(
    publishedItems,
    itemData.id,
    publishedItemsReady,
  );
  const suggestedWireId = nextFreeWireId(siblingItems, publishedItems);

  const handleFieldChange = useCallback(
    (field: keyof ItemDefinition, value: ItemDefinition[keyof ItemDefinition]) => {
      onUpdate({ ...itemData, [field]: value });
    },
    [itemData, onUpdate],
  );

  return (
    <CatalogEditorLayout
      title="Item Editor"
      description="Edit item identity, wire id, stack size, rarity, and weapon type."
    >
      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}
      <IdentityFields
        idLabel="Item ID"
        idValue={itemData.id}
        onIdChange={(value) => {
          if (!identityLocked) {
            handleFieldChange('id', value);
          }
        }}
        idError={idError}
        idDisabled={identityLocked}
        idHelperText={
          identityLocked
            ? PUBLISHED_ITEM_ID_LOCKED_HELPER
            : 'Unique catalog key used by loot tables and inventory.'
        }
        nameLabel="Name"
        nameValue={itemData.name}
        onNameChange={(value) => handleFieldChange('name', value)}
        nameError={fieldErrors.name}
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DraftIntegerField
            label="Wire ID"
            value={itemData.wireId}
            onChange={(value) => {
              if (!identityLocked) {
                handleFieldChange('wireId', value);
              }
            }}
            disabled={identityLocked}
            error={fieldErrors.wireId}
            helperText={
              identityLocked
                ? 'Published wireId cannot be changed.'
                : `Integer 1..${MAX_ITEM_WIRE_ID}. Suggested next free: ${suggestedWireId}.`
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DraftIntegerField
            label="Stack Size"
            value={itemData.stackSize}
            onChange={(value) => handleFieldChange('stackSize', value)}
            error={fieldErrors.stackSize}
            helperText="Minimum 1."
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <SelectField
            label="Rarity"
            labelId="item-rarity-label"
            value={itemData.rarity}
            onChange={(value) => handleFieldChange('rarity', value as ItemRarity)}
            options={ITEM_RARITIES}
            error={fieldErrors.rarity !== undefined}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <SelectField
            label="Weapon Type"
            labelId="item-weapon-type-label"
            value={resolveWeaponType(itemData.weaponType)}
            onChange={(value) => onUpdate(withWeaponType(itemData, value as WeaponType))}
            options={WEAPON_TYPES}
            optionLabels={WEAPON_TYPE_LABELS}
            error={fieldErrors.weaponType !== undefined}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label="Icon Ref"
            value={itemData.iconRef}
            onChange={(event) => handleFieldChange('iconRef', event.target.value)}
            fullWidth
            size="small"
            error={fieldErrors.iconRef !== undefined}
            helperText={fieldErrors.iconRef ?? 'Asset path stored on the item.'}
          />
        </Grid>
      </Grid>
    </CatalogEditorLayout>
  );
}
