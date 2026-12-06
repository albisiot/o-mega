// Modalità a zone (docs/ZONES.md): every effect, keyed by card code.

import type { ZoneEffects } from "./zones.ts";
import { ZONE_EFFECTS_ALFA_OMEGA } from "./zones-effects-alfa-omega.ts";
import { ZONE_EFFECTS_BETA } from "./zones-effects-beta.ts";
import { ZONE_EFFECTS_DELTA_HEROES } from "./zones-effects-delta-heroes.ts";
import { ZONE_EFFECTS_DELTA_NEUTRALS } from "./zones-effects-delta-neutrals.ts";
import { ZONE_EFFECTS_DELTA_VILLAINS } from "./zones-effects-delta-villains.ts";
import { ZONE_EFFECTS_GAMMA } from "./zones-effects-gamma.ts";
import { ZONE_EFFECTS_NUOVE_LEVE } from "./zones-effects-nuove-leve.ts";

export const ZONE_EFFECTS: ZoneEffects = {
  ...ZONE_EFFECTS_DELTA_HEROES,
  ...ZONE_EFFECTS_DELTA_VILLAINS,
  ...ZONE_EFFECTS_DELTA_NEUTRALS,
  ...ZONE_EFFECTS_GAMMA,
  ...ZONE_EFFECTS_BETA,
  ...ZONE_EFFECTS_ALFA_OMEGA,
  ...ZONE_EFFECTS_NUOVE_LEVE,
};
