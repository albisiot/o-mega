// Scontro a squadre (SPEC §5.19, docs/COMBAT.md), batch 15, the fifteenth: 20 of the Nuove leve, the
// characters the volcano's heat has just marked, in code order (P352 to P371: 19 Delta, 1 Gamma),
// written from their card (abilities, Poteri, colour text). Each was simulated on its own card
// (scripts/simulate-combat.mts --report kits --batch 15). From here they go to the database (combat_kits)
// with a migration; the database is then the reference and the EDITOR changes them. Imports with
// their extension, so the simulator can load this file with Node.
import { buildCombatKit as kit, combatPassive as passive } from "./combat-pilot.ts";
import type { CombatKitEntry } from "./combat-kits-batch-1.ts";

export const COMBAT_KITS_BATCH_15: CombatKitEntry[] = [
  {
    // MAG 9, PER 8, VOL 7 (Delta): the old gardener of the charterhouse cloister, whom roots and climbers obey; slow, and no friend of power tools.
    code: "P352",
    name: "Radice",
    faction: "heroes",
    kit: kit(
      "P352",
      { name: "Rovo", scaling: { MAG: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Radici nel selciato", scaling: { MAG: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "MAG" } }] },
      { name: "Il chiostro l'ho piantato io", scaling: { MAG: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.85, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 35, ability: "MAG" } }] },
      passive({ name: "Corre poco", trigger: "battle_start", limit: 1, effects: [{ kind: "status", status: "fortify", turns: 2, to: "self" }], modifiers: { speedPercent: -6 } }),
    ),
  },
  {
    // PER 10, VEL 7, COM 6 (Delta): a boy of the Convitto who never misses with his slingshot and makes the stones glow; no patience.
    code: "P353",
    name: "Fionda",
    faction: "heroes",
    kit: kit(
      "P353",
      { name: "Sasso", scaling: { PER: 0.6, VEL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Dritto in fronte", scaling: { PER: 0.6, VEL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }, { kind: "status", status: "vulnerable", turns: 2, on: "primary", chance: { base: 45, ability: "PER" } }] },
      { name: "Tre colpi in fila", scaling: { PER: 0.6, FUR: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2.15, on: "primary" }] },
      passive({ name: "Mira da cornicione", modifiers: { critPercent: 9, hitPercent: 4 } }),
    ),
  },
  {
    // FOR 10, RES 8, COM 7 (Delta): a pizza maker whose hands swell into giant soft dough that catches whoever falls.
    code: "P354",
    name: "Impasto",
    faction: "heroes",
    kit: kit(
      "P354",
      { name: "Mani di pasta", scaling: { FOR: 0.6, COM: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Lo prendo al volo", scaling: { RES: 0.6, FOR: 0.4 }, target: "self", effects: [{ kind: "shield", multiplier: 0.55, on: "primary" }, { kind: "status", status: "taunt", turns: 2, on: "primary" }] },
      { name: "Infornata", scaling: { FOR: 0.6, COM: 0.4 }, range: "melee", target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.6, on: "primary" }, { kind: "damage", multiplier: 0.5, on: "adjacent" }, { kind: "status", status: "weaken", turns: 1, on: "primary", chance: { base: 40, ability: "FOR" } }] },
      passive({ name: "Lievita", trigger: "hurt", limit: 3, scaling: { RES: 1 }, effects: [{ kind: "shield", multiplier: 0.06, to: "self" }] }),
    ),
  },
  {
    // ENE 9, VEL 6, INT 6 (Delta): a firework maker's daughter who throws firecrackers that burst into walls of colour.
    code: "P355",
    name: "Botto",
    faction: "heroes",
    kit: kit(
      "P355",
      { name: "Petardo", scaling: { ENE: 0.6, VEL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Bengala", scaling: { ENE: 0.6, VEL: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "burn", turns: 1, on: "primary", chance: { base: 35, ability: "ENE" } }, { kind: "damage", multiplier: 0.4, on: "adjacent" }] },
      { name: "Fuochi di Piedigrotta", scaling: { ENE: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1, on: "all" }, { kind: "status", status: "burn", turns: 1, on: "all", chance: { base: 35, ability: "ENE" } }] },
      passive({ name: "Scappa ridendo", trigger: "low_vita", thresholdPercent: 40, limit: 1, effects: [{ kind: "status", status: "haste", turns: 2, to: "self" }] }),
    ),
  },
  {
    // PER 10, VOL 8, INT 7 (Delta): a piano tuner who hears the echo of whoever is trapped under the rubble.
    code: "P356",
    name: "Diapason",
    faction: "heroes",
    kit: kit(
      "P356",
      { name: "La nota", scaling: { PER: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Eco nel crollo", scaling: { PER: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 0.95, on: "primary" }, { kind: "status", status: "vulnerable", turns: 2, on: "primary", chance: { base: 50, ability: "PER" } }] },
      { name: "Tutti in ascolto", scaling: { PER: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.85, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 40, ability: "PER" } }] },
      passive({ name: "Orecchio assoluto", modifiers: { hitPercent: 6, effectChancePercent: 8 } }),
    ),
  },
  {
    // ENE 8, FOR 7, RES 7 (Delta): a firefighter of the Nucleo who rides the water of burst hydrants and pushes fires back with jets from her palms.
    code: "P357",
    name: "Idrante",
    faction: "heroes",
    kit: kit(
      "P357",
      { name: "Getto", scaling: { ENE: 0.6, FOR: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Muro d'acqua", scaling: { ENE: 0.6, RES: 0.4 }, target: "all_allies", effects: [{ kind: "shield", multiplier: 0.3, on: "all" }] },
      { name: "Bocca da incendio", scaling: { ENE: 0.6, FOR: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.5, on: "primary" }, { kind: "status", status: "weaken", turns: 1, on: "primary", chance: { base: 40, ability: "ENE" } }, { kind: "damage", multiplier: 0.55, on: "adjacent" }] },
      passive({ name: "Spegne tutto", trigger: "ally_down", limit: 1, scaling: { ENE: 1 }, effects: [{ kind: "shield", multiplier: 0.25, to: "allies" }] }),
    ),
  },
  {
    // RES 10, FOR 8, VOL 8 (Delta): a shoring worker of the Nucleo whose touch hardens cracked stone into solid rock.
    code: "P358",
    name: "Calce",
    faction: "heroes",
    kit: kit(
      "P358",
      { name: "Malta", scaling: { RES: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "Fa presa", scaling: { RES: 1 }, target: "self", effects: [{ kind: "status", status: "fortify", turns: 2, on: "primary" }, { kind: "status", status: "taunt", turns: 2, on: "primary" }] },
      { name: "La banchina regge", scaling: { RES: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "shield", multiplier: 0.35, on: "all" }, { kind: "status", status: "fortify", turns: 1, on: "all" }] },
      passive({ name: "Lento ma fermo", trigger: "hurt", limit: 2, effects: [{ kind: "status", status: "fortify", turns: 2, to: "self" }], modifiers: { speedPercent: -5 } }),
    ),
  },
  {
    // FOR 9, TEC 8, COM 7 (Delta): a crane operator fitted by the Fucina with four hydraulic arms, who empties bank vaults.
    code: "P359",
    name: "Pinza",
    faction: "villains",
    kit: kit(
      "P359",
      { name: "Quattro braccia", scaling: { FOR: 0.6, TEC: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.35, on: "primary" }] },
      { name: "Strappa la grata", scaling: { FOR: 0.6, TEC: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }, { kind: "status", status: "vulnerable", turns: 2, on: "primary", chance: { base: 45, ability: "FOR" } }] },
      { name: "Lancia l'auto", scaling: { FOR: 0.6, COM: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.8, on: "primary" }, { kind: "damage", multiplier: 0.5, on: "adjacent" }] },
      passive({ name: "Presa idraulica", trigger: "hit", limit: 2, effects: [{ kind: "status", status: "weaken", turns: 1, to: "other", chance: { base: 35, ability: "TEC" } }] }),
    ),
  },
  {
    // PER 9, ENE 9, VEL 6 (Delta): a Fucina security guard with a brass lens in place of an eye that fires heat rays round corners.
    code: "P360",
    name: "Mirino",
    faction: "villains",
    kit: kit(
      "P360",
      { name: "Raggio dalla lente", scaling: { ENE: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Di sponda", scaling: { PER: 0.6, ENE: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }, { kind: "status", status: "vulnerable", turns: 1, on: "primary", chance: { base: 40, ability: "PER" } }] },
      { name: "Taglia il lampione", scaling: { ENE: 0.6, PER: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.55, on: "primary" }, { kind: "damage", multiplier: 0.55, on: "adjacent" }] },
      passive({ name: "Non sbaglia un colpo", modifiers: { critPercent: 10, hitPercent: 3 } }),
    ),
  },
  {
    // ENE 7, RES 6, INT 6 (Delta): a Fucina test subject who breathes out a purple gas that puts guards to sleep.
    code: "P361",
    name: "Miasma",
    faction: "villains",
    kit: kit(
      "P361",
      { name: "Sbuffo", scaling: { ENE: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Nube viola", scaling: { ENE: 0.6, INT: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 1, on: "primary", chance: { base: 45, ability: "ENE" } }, { kind: "damage", multiplier: 0.45, on: "adjacent" }, { kind: "status", status: "weaken", turns: 1, on: "adjacent", chance: { base: 35, ability: "ENE" } }] },
      { name: "Oltre la transenna", scaling: { ENE: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "stun", turns: 1, on: "all", chance: { base: 30, ability: "ENE" } }] },
      passive({ name: "Respira il suo fumo", trigger: "low_vita", thresholdPercent: 30, limit: 1, scaling: { RES: 1 }, effects: [{ kind: "heal", multiplier: 0.35, to: "self" }] }),
    ),
  },
  {
    // MAG 9, INT 7, PER 7 (Delta): a ventriloquist of the Guitti whose wooden puppet has come alive and bites.
    code: "P362",
    name: "Pupazzo",
    faction: "villains",
    kit: kit(
      "P362",
      { name: "Il pupazzo morde", scaling: { MAG: 0.6, PSI: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Parla lui", scaling: { PSI: 0.6, MAG: 0.4 }, effects: [{ kind: "damage", multiplier: 0.85, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "PSI" } }] },
      { name: "Il pupazzo fa da solo", scaling: { MAG: 0.6, PER: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2.1, on: "primary" }] },
      passive({ name: "Due voci", trigger: "hit", limit: 2, scaling: { MAG: 1 }, effects: [{ kind: "damage", multiplier: 0.15, to: "other" }] }),
    ),
  },
  {
    // PER 8, MAG 8, INT 7 (Delta): a set painter of the Guitti whose painted backdrops come true, trams included; fragile as canvas.
    code: "P363",
    name: "Fondale",
    faction: "villains",
    kit: kit(
      "P363",
      { name: "Pennellata", scaling: { MAG: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Porta dipinta", scaling: { MAG: 1 }, target: "self", effects: [{ kind: "shield", multiplier: 0.45, on: "primary" }, { kind: "status", status: "haste", turns: 2, on: "primary" }] },
      { name: "Il tram dipinto", scaling: { MAG: 0.6, TEC: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.6, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 30, ability: "MAG" } }, { kind: "damage", multiplier: 0.5, on: "adjacent" }] },
      passive({ name: "Fragile come la tela", modifiers: { damagePercent: 10, critPercent: 4 } }),
    ),
  },
  {
    // MAG 9, VOL 7, PER 7 (Delta): an old shadow-puppet player of the Guitti whose hand shadows peel off the wall and hunt.
    code: "P364",
    name: "Sagoma",
    faction: "villains",
    kit: kit(
      "P364",
      { name: "Ombra di falco", scaling: { MAG: 0.6, FUR: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.35, on: "primary" }] },
      { name: "Mani contro il faro", scaling: { MAG: 0.6, VOL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 45, ability: "MAG" } }] },
      { name: "Lo stormo d'ombra", scaling: { MAG: 0.6, PER: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1.1, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 35, ability: "MAG" } }] },
      passive({ name: "Dove c'è luce", trigger: "battle_start", limit: 1, effects: [{ kind: "status", status: "vulnerable", turns: 1, to: "enemies", chance: { base: 30, ability: "MAG" } }] }),
    ),
  },
  {
    // VEL 8, FUR 8, RES 6 (Delta): a Ruocco daughter who turns into building dust to dodge and strikes with a fist of it.
    code: "P365",
    name: "Polvere",
    faction: "neutrals",
    kit: kit(
      "P365",
      { name: "Pugno di polvere", scaling: { FUR: 0.6, VEL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Si sfalda", scaling: { VEL: 1 }, target: "self", effects: [{ kind: "shield", multiplier: 0.5, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Nube di cantiere", scaling: { FUR: 0.6, VEL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.85, on: "all" }, { kind: "status", status: "weaken", turns: 1, on: "all", chance: { base: 40, ability: "FUR" } }] },
      passive({ name: "Non la prendi", trigger: "hurt", limit: 1, effects: [{ kind: "status", status: "haste", turns: 2, to: "self" }] }),
    ),
  },
  {
    // ENE 8, VEL 7, PER 7 (Delta): the youngest Ruocco, with a ring of glass and stone shards orbiting him.
    code: "P366",
    name: "Scheggia",
    faction: "neutrals",
    kit: kit(
      "P366",
      { name: "Schegge", scaling: { ENE: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Anello di vetro", scaling: { ENE: 0.6, VEL: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "damage", multiplier: 0.45, on: "adjacent" }] },
      { name: "Raffica", scaling: { ENE: 0.6, PER: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1, on: "all" }] },
      passive({ name: "Gira sempre", modifiers: { damagePercent: 6, speedPercent: 6 } }),
    ),
  },
  {
    // VOL 9, INT 8, PER 7 (Delta): a clerk of the land registry whose glowing stamp freezes whoever it seals.
    code: "P367",
    name: "Timbro",
    faction: "neutrals",
    kit: kit(
      "P367",
      { name: "Protocollo", scaling: { VOL: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Timbrato", scaling: { VOL: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 0.95, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 45, ability: "VOL" } }] },
      { name: "Pratica respinta", scaling: { VOL: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "weaken", turns: 2, on: "all", chance: { base: 35, ability: "VOL" } }] },
      passive({ name: "In triplice copia", trigger: "battle_start", limit: 1, scaling: { VOL: 1 }, effects: [{ kind: "shield", multiplier: 0.2, to: "self" }, { kind: "status", status: "fortify", turns: 1, to: "self" }] }),
    ),
  },
  {
    // PER 9, PSI 8, RES 6 (Delta): a beekeeper whose swarm forms giant fists.
    code: "P368",
    name: "Arnia",
    faction: "neutrals",
    kit: kit(
      "P368",
      { name: "Sciame", scaling: { PSI: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Pungiglioni", scaling: { PSI: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "burn", turns: 2, on: "primary", chance: { base: 40, ability: "PSI" } }] },
      { name: "Il pugno dello sciame", scaling: { PSI: 0.6, RES: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.65, on: "primary" }, { kind: "damage", multiplier: 0.6, on: "adjacent" }] },
      passive({ name: "L'alveare", trigger: "hit", limit: 3, effects: [{ kind: "status", status: "burn", turns: 1, to: "other", chance: { base: 25, ability: "PSI" } }] }),
    ),
  },
  {
    // MAG 8, VEL 7, PER 7 (Delta): a woman of blue flame who lures grave robbers astray among the old tombs.
    code: "P369",
    name: "Fatuo",
    faction: "neutrals",
    kit: kit(
      "P369",
      { name: "Fuoco fatuo", scaling: { MAG: 0.6, VEL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Ti porta fuori strada", scaling: { MAG: 0.6, VEL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 45, ability: "MAG" } }] },
      { name: "Tra le tombe", scaling: { MAG: 0.6, ENE: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2.1, on: "primary" }] },
      passive({ name: "Non si fa toccare", modifiers: { speedPercent: 10, critPercent: 3 } }),
    ),
  },
  {
    // ENE 9, VOL 8, FOR 7 (Delta): a bell ringer whose bell calls down lightning on whoever is below.
    code: "P370",
    name: "Campana",
    faction: "neutrals",
    kit: kit(
      "P370",
      { name: "Rintocco", scaling: { ENE: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Campana a martello", scaling: { ENE: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "ENE" } }] },
      { name: "Il fulmine sul campanile", scaling: { ENE: 0.6, FOR: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 35, ability: "ENE" } }] },
      passive({ name: "Suona l'allarme", trigger: "battle_start", limit: 1, effects: [{ kind: "status", status: "haste", turns: 1, to: "allies" }] }),
    ),
  },
  {
    // COM 8, VEL 7, PER 7 (Gamma): a hairdresser of the Convitto whose long braids move like whips.
    code: "P371",
    name: "Treccia",
    faction: "heroes",
    kit: kit(
      "P371",
      { name: "Frustata", scaling: { COM: 0.6, VEL: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Ti tengo il polso", scaling: { COM: 0.6, PER: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 45, ability: "COM" } }] },
      { name: "Calcio a molla", scaling: { COM: 0.6, VEL: 0.4 }, range: "melee", target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.7, on: "primary" }, { kind: "damage", multiplier: 0.5, on: "adjacent" }] },
      passive({ name: "Pazienza", trigger: "hurt", limit: 2, effects: [{ kind: "status", status: "empower", turns: 1, to: "self" }] }),
    ),
  },
];
