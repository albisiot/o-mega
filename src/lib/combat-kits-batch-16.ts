// Scontro a squadre (SPEC §5.19, docs/COMBAT.md), batch 16, the sixteenth: 20 of the Nuove leve, the
// characters the volcano's heat has just marked, in code order (P372 to P391: 16 Gamma, 4 Beta),
// written from their card (abilities, Poteri, colour text). Each was simulated on its own card
// (scripts/simulate-combat.mts --report kits --batch 16). From here they go to the database (combat_kits)
// with a migration; the database is then the reference and the EDITOR changes them. Imports with
// their extension, so the simulator can load this file with Node.
import { buildCombatKit as kit, combatPassive as passive } from "./combat-pilot.ts";
import type { CombatKitEntry } from "./combat-kits-batch-1.ts";

export const COMBAT_KITS_BATCH_16: CombatKitEntry[] = [
  {
    // RES 10, FOR 8, VOL 7 (Gamma): a diver of the Nucleo armoured in living coral that stings whoever touches it.
    code: "P372",
    name: "Corallo",
    faction: "heroes",
    kit: kit(
      "P372",
      { name: "Ginocchiata di corallo", scaling: { FOR: 0.6, RES: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Corazza viva", scaling: { RES: 1 }, target: "self", effects: [{ kind: "shield", multiplier: 0.6, on: "primary" }, { kind: "status", status: "taunt", turns: 2, on: "primary" }] },
      { name: "Barriera corallina", scaling: { RES: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "shield", multiplier: 0.35, on: "all" }] },
      passive({ name: "Punge chi tocca", trigger: "hurt", limit: 3, scaling: { RES: 1 }, effects: [{ kind: "damage", multiplier: 0.15, to: "other" }] }),
    ),
  },
  {
    // VEL 8, RES 7, FOR 6 (Gamma): a lifeguard whose body turns to sand from the waist down; works alone.
    code: "P373",
    name: "Duna",
    faction: "heroes",
    kit: kit(
      "P373",
      { name: "Calcio di sabbia", scaling: { VEL: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Si disfa", scaling: { VEL: 1 }, target: "self", effects: [{ kind: "status", status: "haste", turns: 2, on: "primary" }, { kind: "status", status: "fortify", turns: 1, on: "primary" }] },
      { name: "La mano di sabbia", scaling: { VEL: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 2.2, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 30, ability: "VEL" } }] },
      passive({ name: "Da sola", modifiers: { damagePercent: 8, hitPercent: 3 } }),
    ),
  },
  {
    // VOL 8, VEL 7, PER 7 (Gamma): a rescuer of the Nucleo who passes through walls to reach whoever is trapped.
    code: "P374",
    name: "Spiraglio",
    faction: "heroes",
    kit: kit(
      "P374",
      { name: "Attraverso", scaling: { VEL: 0.6, PER: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.5, on: "primary" }] },
      { name: "La mano oltre il muro", scaling: { VOL: 0.6, PER: 0.4 }, target: "ally", effects: [{ kind: "heal", multiplier: 1.1, on: "primary" }, { kind: "status", status: "fortify", turns: 1, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Dal muro", scaling: { VEL: 0.6, PER: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 2.6, on: "primary" }] },
      passive({ name: "Mezza dentro, mezza fuori", trigger: "low_vita", thresholdPercent: 35, limit: 1, effects: [{ kind: "status", status: "fortify", turns: 2, to: "self" }, { kind: "status", status: "haste", turns: 1, to: "self" }] }),
    ),
  },
  {
    // INT 8, VOL 8, RES 7 (Gamma): the Nucleo's doctor, whose golden hands close wounds.
    code: "P375",
    name: "Balsamo",
    faction: "heroes",
    kit: kit(
      "P375",
      { name: "Bisturi di luce", scaling: { INT: 0.6, ENE: 0.4 }, effects: [{ kind: "damage", multiplier: 1.3, on: "primary" }] },
      { name: "Mani d'oro", scaling: { INT: 0.6, VOL: 0.4 }, target: "ally", effects: [{ kind: "heal", multiplier: 1, on: "primary" }] },
      { name: "Pronto soccorso", scaling: { INT: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "heal", multiplier: 0.6, on: "all" }] },
      passive({ name: "Giuramento", trigger: "ally_down", limit: 1, scaling: { INT: 1 }, effects: [{ kind: "heal", multiplier: 0.25, to: "allies" }] }),
    ),
  },
  {
    // ENE 10, RES 9, VOL 7 (Gamma): a firefighter who absorbs fire and lava and gives it back.
    code: "P376",
    name: "Spugna",
    faction: "heroes",
    kit: kit(
      "P376",
      { name: "Scarica", scaling: { ENE: 0.6, RES: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Assorbe", scaling: { RES: 0.6, ENE: 0.4 }, target: "self", effects: [{ kind: "shield", multiplier: 0.6, on: "primary" }, { kind: "status", status: "empower", turns: 2, on: "primary" }] },
      { name: "Restituisce tutto", scaling: { ENE: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1, on: "all" }, { kind: "status", status: "burn", turns: 1, on: "all", chance: { base: 30, ability: "ENE" } }] },
      passive({ name: "Più la colpisci", trigger: "hurt", limit: 3, scaling: { ENE: 1 }, effects: [{ kind: "shield", multiplier: 0.07, to: "self" }] }),
    ),
  },
  {
    // RES 9, FOR 8, ENE 7 (Gamma): a Fucina test subject who is molten bronze from the chest down.
    code: "P377",
    name: "Colata",
    faction: "villains",
    kit: kit(
      "P377",
      { name: "Frusta di bronzo", scaling: { FOR: 0.6, ENE: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.25, on: "primary" }] },
      { name: "Lo avvolge", scaling: { FOR: 0.6, ENE: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "FOR" } }] },
      { name: "Ondata fusa", scaling: { ENE: 0.6, FOR: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.5, on: "primary" }, { kind: "status", status: "burn", turns: 1, on: "primary", chance: { base: 40, ability: "ENE" } }, { kind: "damage", multiplier: 0.55, on: "adjacent" }] },
      passive({ name: "Si raffredda e indurisce", trigger: "low_vita", thresholdPercent: 40, limit: 1, scaling: { RES: 1 }, effects: [{ kind: "status", status: "fortify", turns: 2, to: "self" }, { kind: "shield", multiplier: 0.3, to: "self" }] }),
    ),
  },
  {
    // INT 9, TEC 8, RES 7 (Gamma): a Fucina chemist who fires arcs of amber glue that set in mid-air.
    code: "P378",
    name: "Mastice",
    faction: "villains",
    kit: kit(
      "P378",
      { name: "Spruzzo", scaling: { TEC: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Incollati", scaling: { TEC: 0.6, INT: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 0.85, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "TEC" } }, { kind: "damage", multiplier: 0.4, on: "adjacent" }] },
      { name: "Ambra", scaling: { TEC: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "weaken", turns: 2, on: "all", chance: { base: 35, ability: "TEC" } }] },
      passive({ name: "Lenta ma ferma", modifiers: { effectChancePercent: 10, speedPercent: -4 } }),
    ),
  },
  {
    // ENE 8, FOR 7, RES 7 (Gamma): a tanner whose hands make steel rust and crumble.
    code: "P379",
    name: "Mordente",
    faction: "villains",
    kit: kit(
      "P379",
      { name: "Mani di ruggine", scaling: { ENE: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.4, on: "primary" }] },
      { name: "Arrugginisce", scaling: { ENE: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }, { kind: "status", status: "vulnerable", turns: 2, on: "primary", chance: { base: 50, ability: "ENE" } }] },
      { name: "La macchia corre", scaling: { ENE: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 35, ability: "ENE" } }] },
      passive({ name: "Tutto si consuma", modifiers: { damageVsStatus: { status: "vulnerable", percent: 15 } } }),
    ),
  },
  {
    // PER 9, COM 9, VEL 8 (Gamma): a mime of the Guitti who copies any move at the same instant.
    code: "P380",
    name: "Mimo",
    faction: "villains",
    kit: kit(
      "P380",
      { name: "Stesso calcio", scaling: { COM: 0.6, PER: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Lo specchio", scaling: { COM: 0.6, VEL: 0.4 }, target: "self", effects: [{ kind: "status", status: "empower", turns: 2, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Due calci in uno", scaling: { COM: 0.6, PER: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.95, on: "primary" }] },
      passive({ name: "In silenzio", trigger: "hurt", limit: 2, effects: [{ kind: "status", status: "haste", turns: 1, to: "self" }] }),
    ),
  },
  {
    // INT 9, PER 9, PSI 8 (Gamma): the Guitti's old prompter, whose script pages cut like blades.
    code: "P381",
    name: "Copione",
    faction: "villains",
    kit: kit(
      "P381",
      { name: "Pagine taglienti", scaling: { INT: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Suggerisce la battuta", scaling: { INT: 0.6, PSI: 0.4 }, target: "ally", effects: [{ kind: "status", status: "empower", turns: 2, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Il finale l'ho scritto io", scaling: { PSI: 0.6, INT: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.9, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 45, ability: "PSI" } }] },
      passive({ name: "Dalla buca", modifiers: { hitPercent: 5, effectChancePercent: 6 } }),
    ),
  },
  {
    // VEL 8, MAG 8, PER 7 (Gamma): a Guitti illusionist who steps out of mirrors and gives every blow back.
    code: "P382",
    name: "Specchio",
    faction: "villains",
    kit: kit(
      "P382",
      { name: "Scheggia di specchio", scaling: { MAG: 0.6, VEL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Riflesso", scaling: { MAG: 1 }, target: "self", effects: [{ kind: "shield", multiplier: 0.5, on: "primary" }, { kind: "status", status: "fortify", turns: 1, on: "primary" }] },
      { name: "Mille riflessi", scaling: { MAG: 0.6, PER: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 1, on: "all" }, { kind: "status", status: "vulnerable", turns: 1, on: "all", chance: { base: 35, ability: "MAG" } }] },
      passive({ name: "Ti restituisce il colpo", trigger: "hurt", limit: 3, scaling: { MAG: 1 }, effects: [{ kind: "damage", multiplier: 0.22, to: "other" }] }),
    ),
  },
  {
    // ENE 10, VEL 7, PER 6 (Gamma): a Ruocco demolition expert who throws glowing bolts that go off in chains.
    code: "P383",
    name: "Miccia",
    faction: "neutrals",
    kit: kit(
      "P383",
      { name: "Bullone acceso", scaling: { ENE: 0.6, VEL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Catena di scoppi", scaling: { ENE: 0.6, PER: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 0.95, on: "primary" }, { kind: "damage", multiplier: 0.5, on: "adjacent" }] },
      { name: "Tutto il cantiere", scaling: { ENE: 0.6, COM: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }, { kind: "status", status: "burn", turns: 1, on: "all", chance: { base: 30, ability: "ENE" } }] },
      passive({ name: "Miccia corta", modifiers: { damagePercent: 6, critPercent: 4, hitPercent: -3 } }),
    ),
  },
  {
    // FOR 9, RES 8, VEL 6 (Gamma): a Ruocco miner who digs through walls and asphalt with his bare hands.
    code: "P384",
    name: "Scavo",
    faction: "neutrals",
    kit: kit(
      "P384",
      { name: "Pala", scaling: { FOR: 0.6, RES: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.3, on: "primary" }] },
      { name: "Da sotto", scaling: { FOR: 0.6, VEL: 0.4 }, range: "infiltration", effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 30, ability: "FOR" } }] },
      { name: "Geyser di macerie", scaling: { FOR: 0.6, RES: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.6, on: "primary" }, { kind: "damage", multiplier: 0.6, on: "adjacent" }] },
      passive({ name: "Sottoterra", trigger: "battle_start", limit: 1, scaling: { RES: 1 }, effects: [{ kind: "status", status: "fortify", turns: 1, to: "self" }, { kind: "shield", multiplier: 0.25, to: "self" }] }),
    ),
  },
  {
    // RES 10, FOR 8, COM 8 (Gamma): the Agenzia's bodyguard: while the premium is paid, nothing hurts him.
    code: "P385",
    name: "Polizza",
    faction: "neutrals",
    kit: kit(
      "P385",
      { name: "Avambraccio", scaling: { COM: 0.6, FOR: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.15, on: "primary" }] },
      { name: "Il cliente prima", scaling: { RES: 0.6, COM: 0.4 }, target: "ally", effects: [{ kind: "shield", multiplier: 0.8, on: "primary" }] },
      { name: "Copertura totale", scaling: { RES: 0.6, VOL: 0.4 }, target: "all_allies", effects: [{ kind: "shield", multiplier: 0.35, on: "all" }, { kind: "status", status: "taunt", turns: 2, on: "self" }] },
      passive({ name: "Premio pagato", trigger: "low_vita", thresholdPercent: 50, limit: 1, effects: [{ kind: "status", status: "fortify", turns: 2, to: "self" }] }),
    ),
  },
  {
    // INT 10, VOL 8, MAG 8 (Gamma): an Agenzia lawyer whose ribbons of fine print bind whoever signed.
    code: "P386",
    name: "Clausola",
    faction: "neutrals",
    kit: kit(
      "P386",
      { name: "Postilla", scaling: { INT: 0.6, MAG: 0.4 }, effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Clausola vessatoria", scaling: { INT: 0.6, MAG: 0.4 }, effects: [{ kind: "damage", multiplier: 1, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 50, ability: "INT" } }] },
      { name: "Firmato", scaling: { INT: 0.6, VOL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "stun", turns: 1, on: "all", chance: { base: 30, ability: "INT" } }] },
      passive({ name: "Leggere bene", modifiers: { effectChancePercent: 12 } }),
    ),
  },
  {
    // VEL 10, ENE 7, MAG 7 (Gamma): a folk dancer whose spinning raises whirlwinds that lift market stalls.
    code: "P387",
    name: "Pizzica",
    faction: "neutrals",
    kit: kit(
      "P387",
      { name: "Tamburello", scaling: { VEL: 0.6, ENE: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "Il vortice", scaling: { VEL: 0.6, MAG: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 1, on: "primary", chance: { base: 35, ability: "VEL" } }, { kind: "damage", multiplier: 0.45, on: "adjacent" }] },
      { name: "Tutta la piazza balla", scaling: { VEL: 0.6, ENE: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.95, on: "all" }] },
      passive({ name: "Non si ferma", modifiers: { speedPercent: 12 } }),
    ),
  },
  {
    // INT 10, PSI 10, VOL 8 (Beta): the Convitto's old archivist, who raises storms of books and files.
    code: "P388",
    name: "Faldone",
    faction: "heroes",
    kit: kit(
      "P388",
      { name: "Fascicolo", scaling: { PSI: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "Pratica arretrata", scaling: { PSI: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1, on: "primary" }, { kind: "status", status: "stun", turns: 1, on: "primary", chance: { base: 35, ability: "PSI" } }] },
      { name: "L'archivio intero", scaling: { PSI: 0.6, INT: 0.4 }, target: "enemy_and_adjacent", effects: [{ kind: "damage", multiplier: 1.7, on: "primary" }, { kind: "damage", multiplier: 0.6, on: "adjacent" }] },
      passive({ name: "Tutto catalogato", modifiers: { hitPercent: 6, critPercent: 6 } }),
    ),
  },
  {
    // ENE 10, VEL 8, PER 8 (Beta): a DJ of the Convitto who fires strobing beams shaped like sound waves.
    code: "P389",
    name: "Strobo",
    faction: "heroes",
    kit: kit(
      "P389",
      { name: "Battito", scaling: { ENE: 0.6, VEL: 0.4 }, effects: [{ kind: "damage", multiplier: 1.05, on: "primary" }] },
      { name: "Stroboscopica", scaling: { ENE: 0.6, PER: 0.4 }, effects: [{ kind: "damage", multiplier: 0.9, on: "primary" }, { kind: "status", status: "weaken", turns: 2, on: "primary", chance: { base: 45, ability: "ENE" } }] },
      { name: "Il drop", scaling: { ENE: 0.6, VEL: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.85, on: "all" }, { kind: "status", status: "stun", turns: 1, on: "all", chance: { base: 15, ability: "ENE" } }] },
      passive({ name: "Alza il volume", trigger: "battle_start", limit: 1, effects: [{ kind: "status", status: "empower", turns: 1, to: "self" }], modifiers: { speedPercent: 4 } }),
    ),
  },
  {
    // ENE 10, INT 9, RES 7 (Beta): the Nucleo's seismologist, who closes the cracks in the street with her hands.
    code: "P390",
    name: "Faglia",
    faction: "heroes",
    kit: kit(
      "P390",
      { name: "Scossa", scaling: { ENE: 0.6, INT: 0.4 }, effects: [{ kind: "damage", multiplier: 1.1, on: "primary" }] },
      { name: "Ricuce la strada", scaling: { INT: 0.6, RES: 0.4 }, target: "all_allies", effects: [{ kind: "status", status: "fortify", turns: 2, on: "all" }] },
      { name: "Faglia aperta", scaling: { ENE: 0.6, INT: 0.4 }, target: "all_enemies", effects: [{ kind: "damage", multiplier: 0.9, on: "all" }, { kind: "status", status: "stun", turns: 1, on: "all", chance: { base: 25, ability: "ENE" } }] },
      passive({ name: "Sente arrivare la scossa", modifiers: { speedPercent: 6, effectChancePercent: 5 } }),
    ),
  },
  {
    // RES 10, VOL 9, FOR 8 (Beta): a mountain rescuer of the Nucleo who abseils down crater walls.
    code: "P391",
    name: "Cordata",
    faction: "heroes",
    kit: kit(
      "P391",
      { name: "Piccozza", scaling: { FOR: 0.6, PER: 0.4 }, range: "melee", effects: [{ kind: "damage", multiplier: 1.2, on: "primary" }] },
      { name: "In cordata", scaling: { RES: 0.6, VOL: 0.4 }, target: "ally", effects: [{ kind: "shield", multiplier: 0.7, on: "primary" }, { kind: "status", status: "haste", turns: 1, on: "primary" }] },
      { name: "Nessuno resta giù", scaling: { VOL: 0.6, RES: 0.4 }, target: "all_allies", effects: [{ kind: "heal", multiplier: 0.35, on: "all" }, { kind: "status", status: "fortify", turns: 1, on: "all" }] },
      passive({ name: "Tiene il peso", trigger: "ally_down", limit: 1, effects: [{ kind: "status", status: "fortify", turns: 2, to: "allies" }] }),
    ),
  },
];
