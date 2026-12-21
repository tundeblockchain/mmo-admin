import { Stack, Typography } from '@mui/material';
import type { FieldErrors } from '../../../lib/catalogValidation';
import { replaceVariant, setVariantEnabled } from '../../../lib/weaponVariants';
import type { SkillDefinition, WeaponVariantKey } from '../../../types/catalog';
import { EditorAccordion } from '../../form';
import { SkillWeaponVariantCard } from './SkillWeaponVariantCard';

interface SkillWeaponVariantsSectionProps {
  skillData: SkillDefinition;
  onUpdate: (updated: SkillDefinition) => void;
  fieldErrors: FieldErrors;
}

export function SkillWeaponVariantsSection({
  skillData,
  onUpdate,
  fieldErrors,
}: SkillWeaponVariantsSectionProps) {
  const variants = skillData.weaponVariants;

  const setEnabled = (key: WeaponVariantKey, enabled: boolean) => {
    const next = setVariantEnabled(variants, key, enabled);
    if (next === undefined) {
      const { weaponVariants: _omitted, ...rest } = skillData;
      onUpdate(rest);
      return;
    }
    onUpdate({ ...skillData, weaponVariants: next });
  };

  const setVariant = (key: WeaponVariantKey, variant: Parameters<typeof replaceVariant>[2]) => {
    onUpdate({ ...skillData, weaponVariants: replaceVariant(variants, key, variant) });
  };

  return (
    <EditorAccordion title="Weapon variants">
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Optional 1H and 2H overrides. Omitted fields fall back to this skill&apos;s base values.
        Unknown variant keys are rejected on import.
      </Typography>
      <Stack spacing={2}>
        <SkillWeaponVariantCard
          title="One-handed (1H)"
          enabledLabel="Enable one-handed variant"
          enabled={variants?.['1h'] !== undefined}
          variant={variants?.['1h'] ?? {}}
          onEnabledChange={(enabled) => setEnabled('1h', enabled)}
          onChange={(variant) => setVariant('1h', variant)}
          fieldPrefix="weaponVariants.1h"
          fieldErrors={fieldErrors}
        />
        <SkillWeaponVariantCard
          title="Two-handed (2H)"
          enabledLabel="Enable two-handed variant"
          enabled={variants?.['2h'] !== undefined}
          variant={variants?.['2h'] ?? {}}
          onEnabledChange={(enabled) => setEnabled('2h', enabled)}
          onChange={(variant) => setVariant('2h', variant)}
          fieldPrefix="weaponVariants.2h"
          fieldErrors={fieldErrors}
        />
      </Stack>
    </EditorAccordion>
  );
}
