import { Checkbox, FormControlLabel, Grid } from '@mui/material';
import { SKILL_DISPLACEMENT_KINDS } from '../../../lib/catalogSchema';
import type { FieldErrors } from '../../../lib/catalogValidation';
import type { SkillDisplacementKind, SkillWeaponDisplacement, SkillWeaponVariant } from '../../../types/catalog';
import { DraftNumberField, SelectField } from '../../form';

const KIND_LABELS: Record<SkillDisplacementKind, string> = {
  dash: 'Dash',
  leap: 'Leap',
};

interface SkillWeaponDisplacementFieldsProps {
  variant: SkillWeaponVariant;
  onChange: (variant: SkillWeaponVariant) => void;
  fieldPrefix: string;
  fieldErrors: FieldErrors;
}

export function SkillWeaponDisplacementFields({
  variant,
  onChange,
  fieldPrefix,
  fieldErrors,
}: SkillWeaponDisplacementFieldsProps) {
  const displacement = variant.displacement;
  const enabled = displacement !== undefined;

  const updateDisplacement = (next: SkillWeaponDisplacement | undefined) => {
    const { displacement: _omitted, ...rest } = variant;
    onChange(next ? { ...rest, displacement: next } : rest);
  };

  return (
    <>
      <Grid size={{ xs: 12 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={enabled}
              onChange={(_, checked) => {
                updateDisplacement(
                  checked ? { kind: 'dash', maxDistance: 0, durationMs: 0 } : undefined,
                );
              }}
            />
          }
          label="Override displacement"
        />
      </Grid>
      {enabled && displacement ? (
        <>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SelectField
              label="Kind"
              labelId={`${fieldPrefix}-displacement-kind`}
              value={displacement.kind}
              onChange={(value) =>
                updateDisplacement({ ...displacement, kind: value as SkillDisplacementKind })
              }
              options={SKILL_DISPLACEMENT_KINDS}
              optionLabels={KIND_LABELS}
              error={fieldErrors[`${fieldPrefix}.displacement.kind`] !== undefined}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <DraftNumberField
              label="Max Distance"
              value={displacement.maxDistance}
              onChange={(value) =>
                updateDisplacement({ ...displacement, maxDistance: value ?? 0 })
              }
              error={fieldErrors[`${fieldPrefix}.displacement.maxDistance`]}
              helperText="Greater than 0, at most 30."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <DraftNumberField
              label="Duration (ms)"
              value={displacement.durationMs}
              onChange={(value) =>
                updateDisplacement({ ...displacement, durationMs: value ?? 0 })
              }
              integer
              error={fieldErrors[`${fieldPrefix}.displacement.durationMs`]}
              helperText="Integer from 1 to 5000."
            />
          </Grid>
        </>
      ) : null}
    </>
  );
}
