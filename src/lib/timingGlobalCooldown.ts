import type { CombatConstantsData } from '../types/catalog';

export const GLOBAL_COOLDOWN_HELPER_TEXT =
  'Seconds between any two skills. 0 disables it; leave empty to use the server default (0.75s).';

export function setTimingGlobalCooldown(
  data: CombatConstantsData,
  globalCooldown: number | undefined,
): CombatConstantsData {
  const timing = { ...data.timing };
  if (globalCooldown === undefined) {
    delete timing.globalCooldown;
  } else {
    timing.globalCooldown = globalCooldown;
  }

  if (Object.keys(timing).length === 0) {
    const next = { ...data };
    delete next.timing;
    return next;
  }

  return { ...data, timing };
}
