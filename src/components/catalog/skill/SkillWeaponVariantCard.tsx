import { Checkbox, FormControlLabel, Grid, Paper, TextField, Typography } from '@mui/material';
import type { FieldErrors } from '../../../lib/catalogValidation';
import type { SkillWeaponVariant } from '../../../types/catalog';
import { DraftNumberField } from '../../form';
import { SkillWeaponDisplacementFields } from './SkillWeaponDisplacementFields';
import { SkillWeaponVariantTimingFields } from './SkillWeaponVariantTimingFields';

interface SkillWeaponVariantCardProps {
  title: string;
  enabledLabel: string;
  enabled: boolean;
  variant: SkillWeaponVariant;
  onEnabledChange: (enabled: boolean) => void;
  onChange: (variant: SkillWeaponVariant) => void;
  fieldPrefix: string;
  fieldErrors: FieldErrors;
}

export function SkillWeaponVariantCard({
  title,
  enabledLabel,
  enabled,
  variant,
  onEnabledChange,
  onChange,
  fieldPrefix,
  fieldErrors,
}: SkillWeaponVariantCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <FormControlLabel
        control={
          <Checkbox checked={enabled} onChange={(_, checked) => onEnabledChange(checked)} />
        }
        label={enabledLabel}
      />
      {enabled ? (
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Animation Key"
              value={variant.animationKey ?? ''}
              onChange={(event) => {
                const { animationKey: _omitted, ...rest } = variant;
                const next = event.target.value;
                onChange(next === '' ? rest : { ...rest, animationKey: next });
              }}
              size="small"
              fullWidth
              error={fieldErrors[`${fieldPrefix}.animationKey`] !== undefined}
              helperText={
                fieldErrors[`${fieldPrefix}.animationKey`] ??
                'Omitted fields fall back to the skill base values.'
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DraftNumberField
              label="Damage Multiplier"
              value={variant.damageMultiplier}
              onChange={(value) => {
                const { damageMultiplier: _omitted, ...rest } = variant;
                onChange(value === undefined ? rest : { ...rest, damageMultiplier: value });
              }}
              error={fieldErrors[`${fieldPrefix}.damageMultiplier`]}
              helperText="Number ≥ 0. Leave empty to use the skill base."
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DraftNumberField
              label="Range"
              value={variant.range}
              onChange={(value) => {
                const { range: _omitted, ...rest } = variant;
                onChange(value === undefined ? rest : { ...rest, range: value });
              }}
              error={fieldErrors[`${fieldPrefix}.range`]}
              helperText="Number ≥ 0. Leave empty to use the skill base."
            />
          </Grid>
          <SkillWeaponVariantTimingFields
            variant={variant}
            onChange={onChange}
            fieldPrefix={fieldPrefix}
            fieldErrors={fieldErrors}
          />
          <SkillWeaponDisplacementFields
            variant={variant}
            onChange={onChange}
            fieldPrefix={fieldPrefix}
            fieldErrors={fieldErrors}
          />
        </Grid>
      ) : null}
    </Paper>
  );
}
