import { useCallback } from 'react';
import { Alert, Grid } from '@mui/material';
import type { FieldErrors } from '../../lib/catalogValidation';
import type { MonsterDefinition } from '../../types/catalog';
import {
  CatalogEditorLayout,
  CatalogReferenceSelect,
  DraftIntegerField,
  IdentityFields,
} from '../form';

interface MonsterEditorProps {
  monsterData: MonsterDefinition;
  onUpdate: (updated: MonsterDefinition) => void;
  idError?: string | null;
  fieldErrors?: FieldErrors;
  formError?: string | null;
}

export function MonsterEditor({
  monsterData,
  onUpdate,
  idError = null,
  fieldErrors = {},
  formError = null,
}: MonsterEditorProps) {
  const handleFieldChange = useCallback(
    (field: keyof MonsterDefinition, value: MonsterDefinition[keyof MonsterDefinition]) => {
      onUpdate({ ...monsterData, [field]: value });
    },
    [monsterData, onUpdate],
  );

  return (
    <CatalogEditorLayout
      title="Monster Editor"
      description="Pick a drop table from the latest published drop-table catalog. XP and money are per-monster rewards."
    >
      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}
      <IdentityFields
        idLabel="Monster ID"
        idValue={monsterData.id}
        onIdChange={(value) => handleFieldChange('id', value)}
        idError={idError}
        idHelperText="Unique identifier for this monster (e.g. rustback_beetle)."
        nameLabel="Name"
        nameValue={monsterData.name}
        onNameChange={(value) => handleFieldChange('name', value)}
        nameError={fieldErrors.name}
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CatalogReferenceSelect
            catalogType="drop-table"
            label="Drop Table"
            labelId="monster-drop-table-label"
            value={monsterData.dropTableId}
            onChange={(value) => handleFieldChange('dropTableId', value)}
            includeDraft={false}
            error={fieldErrors.dropTableId !== undefined}
            helperText={fieldErrors.dropTableId}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <DraftIntegerField
            label="XP Reward"
            value={monsterData.xpReward}
            onChange={(value) => handleFieldChange('xpReward', value)}
            error={fieldErrors.xpReward}
            helperText="Integer 0 or greater."
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <DraftIntegerField
            label="Money Reward"
            value={monsterData.moneyReward}
            onChange={(value) => handleFieldChange('moneyReward', value)}
            error={fieldErrors.moneyReward}
            helperText="Integer 0 or greater."
          />
        </Grid>
      </Grid>
    </CatalogEditorLayout>
  );
}
