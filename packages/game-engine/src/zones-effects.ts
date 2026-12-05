// Modalità a zone (docs/ZONES.md): every effect, keyed by card code.

import type { ZoneEffects } from "./zones.ts";
import { ZONE_EFFECTS_ALFA_OMEGA } from "./zones-effects-alfa-omega.ts";
import { ZONE_EFFECTS_BETA } from "./zones-effects-beta.ts";
import { ZONE_EFFECTS_GAMMA } from "./zones-effects-gamma.ts";
import { ZONE_EFFECTS_NUOVE_LEVE } from "./zones-effects-nuove-leve.ts";

export const ZONE_EFFECTS: ZoneEffects = { ...ZONE_EFFECTS_GAMMA, ...ZONE_EFFECTS_BETA, ...ZONE_EFFECTS_ALFA_OMEGA, ...ZONE_EFFECTS_NUOVE_LEVE };
