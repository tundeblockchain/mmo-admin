import { Grid } from '@mui/material';
import { useRef, useState } from 'react';
import type { FieldErrors } from '../../../lib/catalogValidation';
import { compactWeaponVariantTiming } from '../../../lib/weaponVariants';
import type { SkillWeaponVariant } from '../../../types/catalog';
import { DraftNumberField } from '../../form';

interface TimingDraft {
  castMs: number | undefined;
  activeMs: number | undefined;
  recoveryMs: number | undefined;
}

interface SkillWeaponVariantTimingFieldsProps {
  variant: SkillWeaponVariant;
  onChange: (variant: SkillWeaponVariant) => void;
  fieldPrefix: string;
  fieldErrors: FieldErrors;
}

function timingFromVariant(variant: SkillWeaponVariant): TimingDraft {
  return {
    castMs: variant.timing?.castMs,
    activeMs: variant.timing?.activeMs,
    recoveryMs: variant.timing?.recoveryMs,
  };
}

export function SkillWeaponVariantTimingFields({
  variant,
  onChange,
  fieldPrefix,
  fieldErrors,
}: SkillWeaponVariantTimingFieldsProps) {
  const lastTimingRef = useRef(variant.timing);
  const [draft, setDraft] = useState(() => timingFromVariant(variant));

  if (lastTimingRef.current !== variant.timing) {
    lastTimingRef.current = variant.timing;
    setDraft(timingFromVariant(variant));
  }

  const commit = (next: TimingDraft) => {
    setDraft(next);
    const { timing: _omitted, ...rest } = variant;
    const timing = compactWeaponVariantTiming(next);
    onChange(timing ? { ...rest, timing } : rest);
  };

  return (
    <>
      <Grid size={{ xs: 12, sm: 4 }}>
        <DraftNumberField
          label="Cast (ms)"
          value={draft.castMs}
          onChange={(value) => commit({ ...draft, castMs: value })}
          integer
          error={fieldErrors[`${fieldPrefix}.timing.castMs`]}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <DraftNumberField
          label="Active (ms)"
          value={draft.activeMs}
          onChange={(value) => commit({ ...draft, activeMs: value })}
          integer
          error={fieldErrors[`${fieldPrefix}.timing.activeMs`]}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <DraftNumberField
          label="Recovery (ms)"
          value={draft.recoveryMs}
          onChange={(value) => commit({ ...draft, recoveryMs: value })}
          integer
          error={fieldErrors[`${fieldPrefix}.timing.recoveryMs`]}
        />
      </Grid>
    </>
  );
}
