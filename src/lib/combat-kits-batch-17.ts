// Scontro a squadre (SPEC §5.19, docs/COMBAT.md), batch 17, the seventeenth: 20 of the Nuove leve, the
// characters the volcano's heat has just marked, in code order (P392 to P411: 8 Beta, 8 Alfa, 4 Omega),
// written from their card (abilities, Poteri, colour text). Each was simulated on its own card
// (scripts/simulate-combat.mts --report kits --batch 17). From here they go to the database (combat_kits)
// with a migration; the database is then the reference and the EDITOR changes them. Imports with
// their extension, so the simulator can load this file with Node.
import { buildCombatKit as kit, combatPassive as passive } from "./combat-pilot.ts";
import type { CombatKitEntry } from "./combat-kits-batch-1.ts";

export const COMBAT_KITS_BATCH_17: CombatKitEntry[] = [
  {
    // FOR 10, COM 8, RES 7 (Beta): a Fucina test subject with a copper forearm that fires blasts of heat.
    code: "P392",
    name: "Protesi",
    faction: "villains",
    kit: kit(
      "P392",
      { name: "Braccio di rame", scaling: { FOR: 0.6, COM: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.35, on: "primary" }] },
      { name: "Colpo di calore", scaling: { FOR: 0.6, RES: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }, { kind: "status", status: "burn", turns: 2, on: "primary", chance: { base: 40, ability: "FOR" } }] },
      { name: "Ribalta l'auto", scaling: { FOR: 0.6, COM: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.7, on: "primary" }, { kind: "damage", multiplier: 0.55, on: "adjacent" }] },
      passive({ name: "Il rinculo", trigger: "hit", limit: 2, effects: [{ kind: "status", status: "fortify", turns: 1, to: "self" }] }),
    ),
  },
  {
    // VEL 10, PER 9, COM 7 (Beta): a Fucina test pilot with wings of steel feathers.
    code: "P393",
    name: "Rapace",
    faction: "villains",
    kit: kit(
      "P393",
      { name: "Piume d'acciaio", scaling: { VEL: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Picchiata", scaling: { VEL: 0.6, COM: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }, { kind: "status", status: "vulnerable", turns: 1, on: "primary", chance: { base: 40, ability: "VEL" } }] },
      { name: "Ventaglio", scaling: { VEL: 0.6, PER: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1, on: "all" }] },
      passive({ name: "Sempre in quota", modifiers: { speedPercent: 8, critPercent: 5 } }),
    ),
  },
  {
    // VOL 10, MAG 10, INT 7 (Beta): the Guitti's leading lady, whose black velvet curtain makes whoever it covers vanish.
    code: "P394",
    name: "Sipario",
    faction: "villains",
    kit: kit(
      "P394",
      { name: "Velluto", scaling: { MAG: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "Cala il sipario", scaling: { MAG: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 0.85, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 40, ability: "MAG" } }] },
      { name: "Fine dello spettacolo", scaling: { MAG: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "weaken", turns: 2, on: "all", chance: { base: 35, ability: "MAG" } }] },
      passive({ name: "Dietro le quinte", trigger: "low_vita", thresholdPercent: 40, limit: 1, scaling: { VOL: 1 }, effects: [{ kind: "shield", multiplier: 0.4, to: "self" }, { kind: "status", status: "haste", turns: 1, to: "self" }] }),
    ),
  },
  {
    // PSI 10, PER 8, RES 6 (Beta): a Guitti storyteller who pulls people's fears out into the open.
    code: "P395",
    name: "Brivido",
    faction: "villains",
    kit: kit(
      "P395",
      { name: "Sussurro", scaling: { PSI: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "La tua paura", scaling: { PSI: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 50, ability: "PSI" } }] },
      { name: "Le ombre escono", scaling: { PSI: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "stun", turns: 1, on: "all", chance: { base: 25, ability: "PSI" } }] },
      passive({ name: "Ti si gela il sangue", trigger: "hurt", limit: 2, effects: [{ kind: "status", status: "weaken", turns: 1, to: "other", chance: { base: 40, ability: "PSI" } }] }),
    ),
  },
  {
    // VOL 10, INT 8, RES 7 (Beta): the Ruocco mother, who makes heaps of rubble vanish and fall elsewhere.
    code: "P396",
    name: "Sgombero",
    faction: "neutrals",
    kit: kit(
      "P396",
      { name: "Sparisce", scaling: { VOL: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "Altrove", scaling: { VOL: 0.6, INT: 0.4 }, target: "ally", effects: [{ kind: "shield", multiplier: 0.6, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Il cumulo cade sul camion", scaling: { VOL: 0.6, ENE: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.8, on: "primary" }, { kind: "damage", multiplier: 0.6, on: "adjacent" }] },
      passive({ name: "Niente si perde", trigger: "ally_down", limit: 1, scaling: { VOL: 1 }, effects: [{ kind: "shield", multiplier: 0.3, to: "allies" }] }),
    ),
  },
  {
    // ENE 10, INT 8, VOL 7 (Beta): an old TV weatherman whose pointer calls down hail.
    code: "P397",
    name: "Isobara",
    faction: "neutrals",
    kit: kit(
      "P397",
      { name: "Grandine", scaling: { ENE: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "Bassa pressione", scaling: { ENE: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.6, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 35, ability: "ENE" } }] },
      { name: "Grandinata", scaling: { ENE: 0.6, PER: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.88, on: "all" }, { kind: "status", status: "stun", turns: 1, on: "all", chance: { base: 20, ability: "ENE" } }] },
      passive({ name: "Previsioni", modifiers: { critPercent: 6, effectChancePercent: 6 } }),
    ),
  },
  {
    // INT 10, PER 10, VOL 7 (Beta): an Agenzia fraud investigator whose eyes see through walls.
    code: "P398",
    name: "Perizia",
    faction: "neutrals",
    kit: kit(
      "P398",
      { name: "Occhio esperto", scaling: { PER: 0.6, INT: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Trova il punto debole", scaling: { PER: 0.6, INT: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1, on: "primary" }, { kind: "status", status: "vulnerable", turns: 2, on: "primary", chance: { base: 55, ability: "PER" } }] },
      { name: "Il placcaggio", scaling: { PER: 0.6, VOL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2, on: "primary" }] },
      passive({ name: "Vede attraverso", modifiers: { damageVsStatus: { status: "vulnerable", percent: 10 }, hitPercent: 4 } }),
    ),
  },
  {
    // VEL 10, PER 9, FOR 8 (Beta): a night watchman who becomes a wolf when the volcano glows red.
    code: "P399",
    name: "Mannaro",
    faction: "neutrals",
    kit: kit(
      "P399",
      { name: "Artigli", scaling: { VEL: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.3, on: "primary" }] },
      { name: "Ululato", scaling: { PER: 0.6, VEL: 0.4 }, target: "self", effects: [{ kind: "status", status: "empower", turns: 2, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Il balzo", scaling: { VEL: 0.6, FOR: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2.2, on: "primary" }] },
      passive({ name: "Fiuta la paura", trigger: "knockout", limit: 2, scaling: { FOR: 1 }, effects: [{ kind: "heal", multiplier: 0.2, to: "self" }] }),
    ),
  },
  {
    // INT 10, VOL 10, MAG 9 (Alfa): the retired teacher who founded the Convitto; her chalk signs become cages.
    code: "P400",
    name: "Lavagna",
    faction: "heroes",
    kit: kit(
      "P400",
      { name: "Gesso", scaling: { INT: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Gabbia di gesso", scaling: { INT: 0.6, MAG: 0.4 }, effects: [{ kind: "damage", multiplier: 1, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 40, ability: "INT" } }] },
      { name: "Tutti al posto", scaling: { VOL: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "weaken", turns: 2, on: "all", chance: { base: 40, ability: "VOL" } }] },
      passive({ name: "Sotto il cinque", modifiers: { damageVsStatus: { status: "weaken", percent: 12 }, effectChancePercent: 6 } }),
    ),
  },
  {
    // FOR 10, RES 10, VOL 8 (Alfa): a dock worker of the Nucleo who grows ten metres tall.
    code: "P401",
    name: "Pertica",
    faction: "heroes",
    kit: kit(
      "P401",
      { name: "Passo da gigante", scaling: { FOR: 0.6, RES: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Solleva l'autobus", scaling: { RES: 0.6, FOR: 0.4 }, target: "self", effects: [{ kind: "shield", multiplier: 0.6, on: "primary" }, { kind: "status", status: "taunt", turns: 2, on: "primary" }] },
      { name: "Dieci metri", scaling: { FOR: 0.6, RES: 0.4 }, range: "melee", target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.75, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 30, ability: "FOR" } }, { kind: "damage", multiplier: 0.6, on: "adjacent" }] },
      passive({ name: "Più cresce", trigger: "low_vita", thresholdPercent: 50, limit: 1, effects: [{ kind: "status", status: "empower", turns: 2, to: "self" }, { kind: "status", status: "fortify", turns: 2, to: "self" }] }),
    ),
  },
  {
    // ENE 9, INT 8, MAG 8 (Alfa): the Fucina's old founder, who forges artificial Signs from liquid light.
    code: "P402",
    name: "Crogiolo",
    faction: "villains",
    kit: kit(
      "P402",
      { name: "Luce liquida", scaling: { ENE: 0.6, MAG: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Forgia un Segno", scaling: { INT: 0.6, ENE: 0.4 }, target: "ally", effects: [{ kind: "shield", multiplier: 0.4, on: "primary" }, { kind: "status", status: "empower", turns: 2, on: "primary" }] },
      { name: "Il crogiolo si rovescia", scaling: { ENE: 0.6, MAG: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1, on: "all" }, { kind: "status", status: "burn", turns: 2, on: "all", chance: { base: 35, ability: "ENE" } }] },
      passive({ name: "Una sola forza", modifiers: { damagePercent: 14, speedPercent: -6 } }),
    ),
  },
  {
    // MAG 10, INT 9, PSI 9 (Alfa): an old nativity-figure maker of the Guitti whose threads of light make people his puppets.
    code: "P403",
    name: "Pastore",
    faction: "villains",
    kit: kit(
      "P403",
      { name: "Il filo", scaling: { MAG: 0.6, PSI: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Tre mosse sole", scaling: { MAG: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 45, ability: "MAG" } }] },
      { name: "Il presepe si muove", scaling: { MAG: 0.6, PSI: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "weaken", turns: 1, on: "all", chance: { base: 40, ability: "PSI" } }] },
      passive({ name: "Chi è appeso ai fili", trigger: "hit", limit: 3, effects: [{ kind: "status", status: "weaken", turns: 1, to: "other", chance: { base: 30, ability: "MAG" } }] }),
    ),
  },
  {
    // PER 9, VEL 8, COM 8 (Alfa): a Guitti extra who steals the talent of whoever holds the stage.
    code: "P404",
    name: "Comparsa",
    faction: "villains",
    kit: kit(
      "P404",
      { name: "Battuta rubata", scaling: { COM: 0.6, PER: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "La scena è mia", scaling: { PSI: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 50, ability: "PSI" } }, { kind: "status", status: "empower", turns: 1, on: "self" }] },
      { name: "Il protagonista sono io", scaling: { PER: 0.6, VEL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2.2, on: "primary" }] },
      passive({ name: "Una faccia sua non ce l'ha", trigger: "knockout", limit: 1, effects: [{ kind: "status", status: "empower", turns: 2, to: "self" }, { kind: "status", status: "haste", turns: 2, to: "self" }] }),
    ),
  },
  {
    // FOR 8, RES 8, VOL 7 (Alfa): the Ruocco father, whose body turns into whatever material he touches.
    code: "P405",
    name: "Mattone",
    faction: "neutrals",
    kit: kit(
      "P405",
      { name: "Pugno d'acciaio", scaling: { FOR: 0.6, RES: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Diventa vetro", scaling: { RES: 1 }, target: "self", effects: [{ kind: "status", status: "fortify", turns: 2, on: "primary" }, { kind: "shield", multiplier: 0.5, on: "primary" }] },
      { name: "Il capofamiglia", scaling: { FOR: 0.6, RES: 0.4 }, range: "melee", target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.8, on: "primary" }, { kind: "damage", multiplier: 0.6, on: "adjacent" }] },
      passive({ name: "Di che materiale sei", trigger: "hurt", limit: 1, effects: [{ kind: "status", status: "fortify", turns: 2, to: "self" }, { kind: "status", status: "empower", turns: 1, to: "self" }] }),
    ),
  },
  {
    // INT 10, PER 10, PSI 9 (Alfa): an Agenzia actuary who sees disasters a moment before they happen.
    code: "P406",
    name: "Rischio",
    faction: "neutrals",
    kit: kit(
      "P406",
      { name: "Calcolo", scaling: { PER: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "L'insegna cade", scaling: { INT: 0.6, PER: 0.4 }, target: "ally", effects: [{ kind: "shield", multiplier: 0.75, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Il disastro previsto", scaling: { PSI: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 40, ability: "PSI" } }] },
      passive({ name: "Lo sapeva già", trigger: "battle_start", limit: 1, scaling: { INT: 1 }, effects: [{ kind: "shield", multiplier: 0.12, to: "allies" }] }),
    ),
  },
  {
    // VOL 10, MAG 10, PER 9 (Alfa): an old woman of the Notturni whose stare brings bad luck.
    code: "P407",
    name: "Malocchio",
    faction: "neutrals",
    kit: kit(
      "P407",
      { name: "Lo sguardo", scaling: { MAG: 0.6, VOL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Il malocchio", scaling: { MAG: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 0.95, on: "primary" }, { kind: "status", status: "vulnerable", turns: 2, on: "primary", chance: { base: 50, ability: "MAG" } }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 40, ability: "MAG" } }] },
      { name: "Iettatura", scaling: { MAG: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "weaken", turns: 2, on: "all", chance: { base: 40, ability: "MAG" } }] },
      passive({ name: "Le corna non bastano", modifiers: { effectChancePercent: 10, damageVsStatus: { status: "weaken", percent: 8 } } }),
    ),
  },
  {
    // FOR 10, RES 10, ENE 10 (Omega): a volcanologist of the Nucleo turned to basalt, who stops lava flows with his fists.
    code: "P408",
    name: "Basalto",
    faction: "heroes",
    kit: kit(
      "P408",
      { name: "Pugno di basalto", scaling: { FOR: 0.6, ENE: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Raffredda la colata", scaling: { ENE: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "ENE" } }] },
      { name: "Muro di colonne", scaling: { RES: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "shield", multiplier: 0.4, on: "all" }, { kind: "status", status: "fortify", turns: 1, on: "all" }] },
      passive({ name: "Pelle di roccia", trigger: "battle_start", limit: 1, scaling: { RES: 1 }, effects: [{ kind: "shield", multiplier: 0.25, to: "self" }, { kind: "status", status: "fortify", turns: 1, to: "self" }] }),
    ),
  },
  {
    // FOR 10, RES 10, ENE 10 (Omega): the Fucina's masterpiece, rebuilt from mismatched parts that fly back into place.
    code: "P409",
    name: "Ricambio",
    faction: "villains",
    kit: kit(
      "P409",
      { name: "Pezzi di ricambio", scaling: { FOR: 0.6, ENE: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Si rimonta", scaling: { RES: 0.6, ENE: 0.4 }, target: "self", effects: [{ kind: "heal", multiplier: 0.6, on: "primary" }, { kind: "status", status: "fortify", turns: 1, on: "primary" }] },
      { name: "Carica a pezzi", scaling: { FOR: 0.6, ENE: 0.4 }, range: "melee", target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.9, on: "primary" }, { kind: "damage", multiplier: 0.65, on: "adjacent" }] },
      passive({ name: "Fenice di rottami", trigger: "low_vita", thresholdPercent: 20, limit: 1, scaling: { RES: 1 }, effects: [{ kind: "heal", multiplier: 0.5, to: "self" }, { kind: "status", status: "empower", turns: 2, to: "self" }] }),
    ),
  },
  {
    // INT 10, VOL 10, MAG 10 (Omega): an old film editor who rewinds time: a collapse goes back up, brick by brick.
    code: "P410",
    name: "Moviola",
    faction: "neutrals",
    kit: kit(
      "P410",
      { name: "Fotogramma", scaling: { MAG: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Riavvolgi", scaling: { MAG: 0.6, INT: 0.4 }, target: "ally", effects: [{ kind: "heal", multiplier: 1, on: "primary" }, { kind: "status", status: "fortify", turns: 1, on: "primary" }] },
      { name: "Il crollo all'indietro", scaling: { MAG: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "heal", multiplier: 0.55, on: "all" }, { kind: "status", status: "haste", turns: 1, on: "all" }] },
      passive({ name: "Rivediamola", trigger: "low_vita", thresholdPercent: 25, limit: 1, scaling: { MAG: 1 }, effects: [{ kind: "heal", multiplier: 0.45, to: "self" }] }),
    ),
  },
  {
    // VOL 10, PER 10, PSI 10 (Omega): a sleepwalker who leaves her body in bed and enters other people's dreams.
    code: "P411",
    name: "Sonnambula",
    faction: "neutrals",
    kit: kit(
      "P411",
      { name: "Mano di sogno", scaling: { PSI: 0.6, PER: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Sogna in grande", scaling: { PSI: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "status", status: "empower", turns: 1, on: "all" }] },
      { name: "Fuori dalla finestra", scaling: { PSI: 0.6, PER: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "PSI" } }] },
      passive({ name: "Il corpo resta a letto", modifiers: { critPercent: 8, speedPercent: 6 } }),
    ),
  },
];
