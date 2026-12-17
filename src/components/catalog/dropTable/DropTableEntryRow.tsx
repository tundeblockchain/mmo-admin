import { Box, Grid, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { DropTableEntry } from '../../../types/catalog';
import type { FieldErrors } from '../../../lib/catalogValidation';
import { BlurPercentField, CatalogReferenceSelect, DraftIntegerField } from '../../form';

interface DropTableEntryRowProps {
  entry: DropTableEntry;
  index: number;
  fieldErrors: FieldErrors;
  onChange: (updated: DropTableEntry) => void;
  onRemove: () => void;
}

export function DropTableEntryRow({
  entry,
  index,
  fieldErrors,
  onChange,
  onRemove,
}: DropTableEntryRowProps) {
  const prefix = `entries.${index}`;

  return (
    <Box sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
      <Grid container spacing={2} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 12, sm: 5 }}>
          <CatalogReferenceSelect
            catalogType="item"
            label="Item"
            labelId={`drop-entry-item-${index}-label`}
            value={entry.itemId}
            onChange={(value) => onChange({ ...entry, itemId: value })}
            includeDraft={false}
            error={fieldErrors[`${prefix}.itemId`] !== undefined}
            helperText={fieldErrors[`${prefix}.itemId`]}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <BlurPercentField
            label="Chance"
            value={entry.chance}
            onChange={(value) => onChange({ ...entry, chance: value })}
            error={fieldErrors[`${prefix}.chance`]}
            helperText="Stored as 0 to 1."
          />
        </Grid>
        <Grid size={{ xs: 5, sm: 1.5 }}>
          <DraftIntegerField
            label="Min"
            value={entry.minQuantity}
            onChange={(value) => onChange({ ...entry, minQuantity: value })}
            error={fieldErrors[`${prefix}.minQuantity`]}
          />
        </Grid>
        <Grid size={{ xs: 5, sm: 1.5 }}>
          <DraftIntegerField
            label="Max"
            value={entry.maxQuantity}
            onChange={(value) => onChange({ ...entry, maxQuantity: value })}
            error={fieldErrors[`${prefix}.maxQuantity`]}
          />
        </Grid>
        <Grid size={{ xs: 2, sm: 1 }}>
          <IconButton aria-label={`Remove entry ${index + 1}`} onClick={onRemove}>
            <DeleteIcon />
          </IconButton>
        </Grid>
      </Grid>
    </Box>
  );
}
