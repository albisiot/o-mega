// Modalità a zone (docs/ZONES.md): the effects an admin builds in the EDITOR. Each template is a
// kind of effect («All'arrivo: +N Presenza a…», «Sempre: le carte avversarie qui hanno −N»…) with
// the values the admin sets (how strong, whom it hits, when it holds); the text the players read
// comes from the same values. A card with a template in zone_cards.effect uses it instead of its
// own effect of zones-effects-*.ts; the match keeps the specs of its cards in its setup, so an
// edit never changes a match under way.

import { otherSide } from "./match.ts";
import type { Side } from "./types.ts";
import { bestOption, unitByUid } from "./zones-ai.ts";
import {
  addCharge,
  addLastingCharge,
  addMark,
  addToHand,
  addToken,
  absorb,
  atRandom,
  canMoveTo,
  cardOfUnit,
  changePresence,
  changeSide,
  discardFromDeck,
  discardFromHand,
  drawCard,
  eliminate,
  exile,
  extendZoneMatch,
  freeSlots,
  leadsOnBase,
  moveUnit,
  presenceOf,
  putIntoPlay,
  randomPoolCard,
  returnToHand,
  silence,
  strongest,
  takeCards,
  takeFromDiscard,
  threatRequires,
  unitsIn,
  unitsOf,
  zonesLed,
  type ZoneEffect,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { peekNextThreat, seeDeckTop, seeRandomHandCards, seeWholeHand } from "./zones-intel.ts";

/** A card's effect as the admin set it: a template and its values. */
export type ZoneEffectSpec = { template: string; params: Record<string, number | string> };

/**
 * A card's effects as the admin set them, in the order they act: one or more specs. A single spec
 * (the shape saved before cards could have more than one) reads as a list of one. In a list,
 * «own» stands for the card's own effect of the engine (zones-effects-*.ts), so an admin can add
 * to it instead of replacing it; «none» is only ever alone (no effect at all).
 */
export type ZoneCardEffect = ZoneEffectSpec | ZoneEffectSpec[];

/** At most this many effects on one card (the database checks the same, zone_cards.effect). */
export const ZONE_MAX_CARD_EFFECTS = 3;

/** The template code that stands for the card's own effect of the engine. */
export const ZONE_OWN_EFFECT = "own";

export type ZoneTemplateMoment =
  | "none" | "arrive" | "ongoing" | "end_turn" | "start_turn" | "react" | "activate" | "game_start" | "discard" | "objective";

export const ZONE_TEMPLATE_MOMENTS: { value: ZoneTemplateMoment; label: string }[] = [
  { value: "arrive", label: "All'arrivo" },
  { value: "ongoing", label: "Sempre" },
  { value: "end_turn", label: "A fine turno" },
  { value: "start_turn", label: "A inizio turno" },
  { value: "react", label: "Quando… (reazione)" },
  { value: "activate", label: "Attiva (all'attivazione)" },
  { value: "game_start", label: "Inizio partita" },
  { value: "discard", label: "Allo scarto" },
  { value: "objective", label: "Obiettivo" },
  { value: "none", label: "Nessun effetto" },
];

type Option = { value: string; label: string };
export type ZoneTemplateParam =
  | { key: string; label: string; kind: "number"; min: number; max: number; default: number }
  | { key: string; label: string; kind: "choice"; options: Option[]; default: string };
type Params = Record<string, number | string>;

export type ZoneEffectTemplate = {
  code: string;
  moment: ZoneTemplateMoment;
  /** The kind of effect, as the admin picks it. */
  label: string;
  params: ZoneTemplateParam[];
  /** The text on the card. */
  text: (p: Params) => string;
  build: (p: Params) => ZoneEffect;
};

// ---------------------------------------------------------------------------------------------
// Values: whom, when, how many

const n = (p: Params, key: string) => Number(p[key]);
const s = (p: Params, key: string) => String(p[key]);
const signed = (x: number) => (x >= 0 ? `+${x}` : `−${-x}`);

const num = (key: string, label: string, min: number, max: number, def: number): ZoneTemplateParam => ({ key, label, kind: "number", min, max, default: def });
const choice = (key: string, label: string, options: Option[], def?: string): ZoneTemplateParam => ({ key, label, kind: "choice", options, default: def ?? options[0].value });
const labelOf = (options: Option[], value: string) => options.find((o) => o.value === value)?.label ?? value;

/** The abilities as the cards' texts name them. */
export const ZONE_ABILITY_NAMES: Record<string, string> = {
  FOR: "Forza", VEL: "Velocità", RES: "Resistenza", INT: "Intelligenza", VOL: "Volontà", PER: "Percezione",
  ENE: "Energia", MAG: "Magia", PSI: "Psiche", COM: "Combattimento", TEC: "Tecnologia", FUR: "Furtività",
};

const ALLY_TARGETS: Option[] = [
  { value: "self", label: "questa carta" },
  { value: "ally_weakest_here", label: "la tua altra carta più debole qui" },
  { value: "ally_random_here", label: "un'altra tua carta a caso qui" },
  { value: "ally_chosen_here", label: "un'altra tua carta qui, a tua scelta" },
  { value: "allies_here", label: "le altre tue carte qui" },
  { value: "allies_all", label: "tutte le altre tue carte" },
];
const FOE_ONE: Option[] = [
  { value: "foe_strongest_here", label: "la carta avversaria più forte qui" },
  { value: "foe_weakest_here", label: "la carta avversaria più debole qui" },
  { value: "foe_random_here", label: "una carta avversaria a caso qui" },
  { value: "foe_chosen_here", label: "una carta avversaria qui, a tua scelta" },
];
const FOE_TARGETS: Option[] = [
  ...FOE_ONE,
  { value: "foes_here", label: "le carte avversarie qui" },
  { value: "foes_all", label: "tutte le carte avversarie" },
];

const CONDITIONS: Option[] = [
  { value: "always", label: "sempre" },
  { value: "winning", label: "se stai vincendo questo quartiere" },
  { value: "losing", label: "se stai perdendo questo quartiere" },
  { value: "alone", label: "se è la tua unica carta qui" },
  { value: "full", label: "se hai tutti i posti pieni qui" },
  { value: "foe_here", label: "se qui c'è almeno una carta avversaria" },
  { value: "late", label: "dal turno 4 in poi" },
  ...Object.entries(ZONE_ABILITY_NAMES).map(([code, name]) => ({ value: `threat_${code}`, label: `se la Minaccia di questo quartiere chiede ${name}` })),
];
/** « se …» after the effect (nothing for «sempre»). */
const when = (p: Params, key = "cond") => (s(p, key) === "always" ? "" : ` ${labelOf(CONDITIONS, s(p, key))}`);

function holds(g: ZoneGame, self: ZoneUnit, cond: string): boolean {
  const mine = unitsIn(g, self.zone, self.side);
  if (cond === "always") return true;
  if (cond === "winning") return leadsOnBase(g, self.side, self.zone);
  if (cond === "losing") return leadsOnBase(g, otherSide(self.side), self.zone);
  if (cond === "alone") return mine.length === 1 && mine[0] === self;
  if (cond === "full") return mine.length >= g.s.rules.slots;
  if (cond === "foe_here") return unitsIn(g, self.zone, otherSide(self.side)).length > 0;
  if (cond === "late") return g.s.turn >= 4;
  if (cond.startsWith("threat_")) return threatRequires(g, self.zone, cond.slice(7));
  return false;
}

const allies = (g: ZoneGame, self: ZoneUnit, here: boolean) => (here ? unitsIn(g, self.zone, self.side) : unitsOf(g, self.side)).filter((u) => u !== self);
const foes = (g: ZoneGame, self: ZoneUnit, here: boolean) => (here ? unitsIn(g, self.zone, otherSide(self.side)) : unitsOf(g, otherSide(self.side)));

/**
 * The units a target names, now. «A tua scelta»: the person chooses (the bot: the best for it),
 * shown by what `apply` does to each; `fits` keeps only the units the effect may hit.
 */
function targets(g: ZoneGame, self: ZoneUnit, target: string, apply: (copy: ZoneGame, u: ZoneUnit) => void, fits: (u: ZoneUnit) => boolean = () => true): ZoneUnit[] {
  if (target === "self") return [self];
  const ally = target.startsWith("ally") || target.startsWith("allies");
  const here = target.endsWith("_here");
  const pool = (ally ? allies(g, self, here) : foes(g, self, here)).filter(fits);
  if (target === "allies_here" || target === "allies_all" || target === "foes_here" || target === "foes_all") return pool;
  if (pool.length === 0) return [];
  if (target.endsWith("weakest_here")) return [strongest(g, pool, true)!];
  if (target.endsWith("strongest_here")) return [strongest(g, pool)!];
  if (target.endsWith("random_here")) return [atRandom(g, pool)!];
  const uid = bestOption(g, self.side, pool.map((u) => u.uid), (copy, id) => {
    const u = unitByUid(copy, id);
    if (u) apply(copy, u);
  }, true);
  const picked = uid === null ? null : unitByUid(g, uid);
  return picked ? [picked] : [];
}

/** «+N Presenza a …» (or «−N … a …»), as one sentence. */
function presenceText(amount: number, target: string, options: Option[]): string {
  return target === "self" ? `${signed(amount)} Presenza.` : `${signed(amount)} Presenza a ${labelOf(options, target)}.`;
}

const upTo = (max: number) => (max > 0 ? ` con ${max} Presenza o meno` : "");
/** Only the units with at most `max` Presenza now (0: any). */
const fitsMax = (g: ZoneGame, max: number) => (u: ZoneUnit) => max <= 0 || presenceOf(g, u) <= max;

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function randomOtherZone(g: ZoneGame, u: ZoneUnit, by: Side): number | null {
  return atRandom(g, g.s.districts.map((_, z) => z).filter((z) => canMoveTo(g, u, z, by)));
}

// ---------------------------------------------------------------------------------------------
// The templates

const AMOUNT = (def = 2, max = 10) => num("amount", "Quanto", 1, max, def);

export const ZONE_EFFECT_TEMPLATES: ZoneEffectTemplate[] = [
  {
    code: "none",
    moment: "none",
    label: "Nessun effetto",
    params: [],
    text: () => "",
    build: () => ({}),
  },

  // --- All'arrivo -----------------------------------------------------------------------------
  {
    code: "arrive_presence",
    moment: "arrive",
    label: "Dà Presenza",
    params: [choice("target", "A chi", ALLY_TARGETS), AMOUNT()],
    text: (p) => presenceText(n(p, "amount"), s(p, "target"), ALLY_TARGETS),
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void changePresence(copy, t, n(p, "amount"), t))) changePresence(g, u, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "arrive_weaken",
    moment: "arrive",
    label: "Toglie Presenza",
    params: [choice("target", "A chi", FOE_TARGETS), AMOUNT()],
    text: (p) => `−${n(p, "amount")} Presenza a ${labelOf(FOE_TARGETS, s(p, "target"))}.`,
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void changePresence(copy, t, -n(p, "amount"), null))) changePresence(g, u, -n(p, "amount"), self);
      },
    }),
  },
  {
    code: "arrive_eliminate",
    moment: "arrive",
    label: "Elimina una carta",
    params: [choice("target", "Quale", FOE_ONE, "foe_weakest_here"), num("max", "Solo se ha Presenza fino a (0 = qualsiasi)", 0, 20, 4)],
    text: (p) => `Elimina ${labelOf(FOE_ONE, s(p, "target"))}${upTo(n(p, "max"))}.`,
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void eliminate(copy, t, self.side), fitsMax(g, n(p, "max")))) eliminate(g, u, self.side);
      },
    }),
  },
  {
    code: "arrive_exile",
    moment: "arrive",
    label: "Esilia una carta (fuori dalla partita)",
    params: [choice("target", "Quale", FOE_ONE, "foe_weakest_here"), num("max", "Solo se ha Presenza fino a (0 = qualsiasi)", 0, 20, 3)],
    text: (p) => `Esilia ${labelOf(FOE_ONE, s(p, "target"))}${upTo(n(p, "max"))}: esce dalla partita per sempre.`,
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void exile(copy, t, self.side), fitsMax(g, n(p, "max")))) exile(g, u, self.side);
      },
    }),
  },
  {
    code: "arrive_move_foe",
    moment: "arrive",
    label: "Sposta una carta avversaria",
    params: [choice("target", "Quale", FOE_ONE, "foe_strongest_here")],
    text: (p) => `Sposta ${labelOf(FOE_ONE, s(p, "target"))} in un altro quartiere a caso.`,
    build: (p) => ({
      arrive: (g, self) => {
        const tryMove = (copy: ZoneGame, t: ZoneUnit) => {
          const z = copy.s.districts.map((_, i) => i).find((i) => canMoveTo(copy, t, i, self.side));
          if (z !== undefined) moveUnit(copy, t, z, self.side);
        };
        for (const u of targets(g, self, s(p, "target"), tryMove, (u) => randomOtherZoneExists(g, u, self.side))) {
          const z = randomOtherZone(g, u, self.side);
          if (z !== null) moveUnit(g, u, z, self.side);
        }
      },
    }),
  },
  {
    code: "arrive_steal",
    moment: "arrive",
    label: "Porta una carta dalla tua parte",
    params: [choice("target", "Quale", FOE_ONE, "foe_weakest_here"), num("max", "Solo se ha Presenza fino a (0 = qualsiasi)", 0, 20, 3)],
    text: (p) => `${capitalized(labelOf(FOE_ONE, s(p, "target")))}${upTo(n(p, "max"))} passa dalla tua parte, se qui hai un posto libero.`,
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void changeSide(copy, t, self.side), fitsMax(g, n(p, "max")))) changeSide(g, u, self.side);
      },
    }),
  },
  {
    code: "arrive_bounce",
    moment: "arrive",
    label: "Rimanda in mano una carta avversaria",
    params: [choice("target", "Quale", FOE_ONE, "foe_strongest_here"), num("costUp", "Le costa in più", 0, 3, 0)],
    text: (p) =>
      `${capitalized(labelOf(FOE_ONE, s(p, "target")))} torna nella mano dell'avversario${n(p, "costUp") > 0 ? ` e costa ${n(p, "costUp")} in più` : ""}.`,
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void returnToHand(copy, t, n(p, "costUp")))) returnToHand(g, u, n(p, "costUp"));
      },
    }),
  },
  {
    code: "arrive_silence",
    moment: "arrive",
    label: "Toglie l'effetto",
    params: [choice("target", "A chi", [...FOE_ONE, { value: "foes_here", label: "le carte avversarie qui" }], "foe_strongest_here")],
    text: (p) => {
      const who = labelOf([...FOE_ONE, { value: "foes_here", label: "le carte avversarie qui" }], s(p, "target"));
      return s(p, "target") === "foes_here" ? `${capitalized(who)} perdono il loro effetto.` : `${capitalized(who)} perde il suo effetto.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => silence(copy, t))) silence(g, u);
      },
    }),
  },
  {
    code: "arrive_draw",
    moment: "arrive",
    label: "Pesca carte",
    params: [num("count", "Quante", 1, 3, 1)],
    text: (p) => (n(p, "count") === 1 ? "Pesca una carta." : `Pesca ${n(p, "count")} carte.`),
    build: (p) => ({
      arrive: (g, self) => {
        for (let i = 0; i < n(p, "count"); i++) drawCard(g, self.side);
      },
    }),
  },
  {
    code: "arrive_discard",
    moment: "arrive",
    label: "Fa scartare carte",
    params: [
      choice("who", "Chi scarta", [{ value: "foe", label: "l'avversario" }, { value: "you", label: "tu" }]),
      choice("from", "Da dove", [{ value: "hand", label: "a caso dalla mano" }, { value: "deck", label: "dalla cima del mazzo" }]),
      num("count", "Quante", 1, 3, 1),
    ],
    text: (p) => {
      const c = n(p, "count");
      const cards = c === 1 ? "una carta" : `${c} carte`;
      const foe = s(p, "who") === "foe";
      if (s(p, "from") === "hand") return foe ? `L'avversario scarta ${cards} a caso dalla sua mano.` : `Scarta ${cards} a caso dalla tua mano.`;
      return foe ? `L'avversario scarta ${c === 1 ? "la prima carta" : `le prime ${c} carte`} del suo mazzo.` : `Scarta ${c === 1 ? "la prima carta" : `le prime ${c} carte`} del tuo mazzo.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const side = s(p, "who") === "foe" ? otherSide(self.side) : self.side;
        if (s(p, "from") === "deck") {
          discardFromDeck(g, side, n(p, "count"), self.side);
          return;
        }
        for (let i = 0; i < n(p, "count"); i++) {
          const pick = atRandom(g, g.s.sides[side].hand);
          if (pick) discardFromHand(g, side, pick.hid, self.side);
        }
      },
    }),
  },
  {
    code: "arrive_charge",
    moment: "arrive",
    label: "Carica del prossimo turno",
    params: [choice("who", "A chi", [{ value: "you", label: "a te" }, { value: "foe", label: "all'avversario" }]), num("amount", "Quanta (anche negativa)", -3, 3, 1)],
    text: (p) =>
      s(p, "who") === "you"
        ? `Il prossimo turno hai ${signed(n(p, "amount"))} Carica.`
        : `L'avversario ha ${signed(n(p, "amount"))} Carica nel suo prossimo turno.`,
    build: (p) => ({
      arrive: (g, self) => addMark(g, { kind: "charge", side: s(p, "who") === "you" ? self.side : otherSide(self.side), turn: g.s.turn + 1, delta: n(p, "amount") }),
    }),
  },
  {
    code: "arrive_lasting_charge",
    moment: "arrive",
    label: "Carica in più per sempre",
    params: [num("amount", "Quanta", 1, 2, 1)],
    text: (p) => `Da ora hai +${n(p, "amount")} Carica in ogni turno.`,
    build: (p) => ({ arrive: (g, self) => addLastingCharge(g, self.side, n(p, "amount")) }),
  },
  {
    code: "arrive_discount",
    moment: "arrive",
    label: "Sconto sul prossimo turno",
    params: [num("amount", "Quanto", 1, 3, 1)],
    text: (p) => `Il prossimo turno le tue carte costano ${n(p, "amount")} in meno.`,
    build: (p) => ({ arrive: (g, self) => addMark(g, { kind: "cost", side: self.side, turn: g.s.turn + 1, delta: -n(p, "amount") }) }),
  },
  {
    code: "arrive_tokens",
    moment: "arrive",
    label: "Mette pedine",
    params: [
      num("count", "Quante", 1, 3, 1),
      num("presence", "Presenza di ognuna", 1, 8, 2),
      choice("where", "Dove", [
        { value: "here", label: "in questo quartiere" },
        { value: "others", label: "in ognuno degli altri quartieri" },
        { value: "all", label: "in ogni quartiere" },
      ]),
    ],
    text: (p) => {
      const c = n(p, "count");
      const what = c === 1 ? `una pedina da ${n(p, "presence")} Presenza` : `${c} pedine da ${n(p, "presence")} Presenza`;
      return `Metti ${what} ${labelOf([{ value: "here", label: "in questo quartiere" }, { value: "others", label: "in ognuno degli altri quartieri" }, { value: "all", label: "in ogni quartiere" }], s(p, "where"))}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const zones = g.s.districts.map((_, z) => z).filter((z) => (s(p, "where") === "here" ? z === self.zone : s(p, "where") === "others" ? z !== self.zone : true));
        for (const z of zones) for (let i = 0; i < n(p, "count"); i++) addToken(g, self.side, z, "Pedina", n(p, "presence"));
      },
    }),
  },
  {
    code: "arrive_create",
    moment: "arrive",
    label: "Crea carte a caso in mano",
    params: [
      num("count", "Quante", 1, 2, 1),
      num("maxCost", "Costo fino a", 0, 9, 9),
      choice("faction", "Fazione", [
        { value: "any", label: "qualsiasi" },
        { value: "heroes", label: "Eroi" },
        { value: "villains", label: "Cattivi" },
        { value: "neutrals", label: "Neutrali" },
      ]),
    ],
    text: (p) => {
      const c = n(p, "count");
      const filters = [n(p, "maxCost") < 9 ? `Costo fino a ${n(p, "maxCost")}` : "", s(p, "faction") === "any" ? "" : { heroes: "Eroi", villains: "Cattivi", neutrals: "Neutrali" }[s(p, "faction")] ?? ""].filter(Boolean);
      return `Aggiungi alla tua mano ${c === 1 ? "un personaggio" : `${c} personaggi`} a caso${filters.length ? ` (${filters.join(", ")})` : ""} fuori dai mazzi.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        for (let i = 0; i < n(p, "count"); i++) {
          const card = randomPoolCard(g, (c) => c.cost <= n(p, "maxCost") && (s(p, "faction") === "any" || c.faction === s(p, "faction")));
          if (card) addToHand(g, self.side, card);
        }
      },
    }),
  },
  {
    code: "arrive_absorb",
    moment: "arrive",
    label: "Fonde con sé carte di un Costo",
    params: [num("cost", "Costo delle carte", 0, 6, 1), choice("scope", "Da chi", [{ value: "own", label: "solo dalla tua mano e dal tuo mazzo" }, { value: "both", label: "dalle mani e dai mazzi di entrambi" }])],
    text: (p) =>
      s(p, "scope") === "own"
        ? `Fonde con sé le carte di Costo ${n(p, "cost")} nella tua mano e nel tuo mazzo: prende la loro Presenza.`
        : `Fonde con sé le carte di Costo ${n(p, "cost")} nelle mani e nei mazzi di entrambi: prende la loro Presenza.`,
    build: (p) => ({
      arrive: (g, self) => {
        const sides: Side[] = s(p, "scope") === "own" ? [self.side] : [self.side, otherSide(self.side)];
        absorb(g, self, takeCards(g, sides, { hand: true, deck: true }, (c) => c.cost === n(p, "cost")));
      },
    }),
  },
  {
    code: "arrive_extend",
    moment: "arrive",
    label: "Allunga la partita",
    params: [num("turns", "Turni in più", 1, 3, 1)],
    text: (p) => (n(p, "turns") === 1 ? "La partita dura un turno in più." : `La partita dura ${n(p, "turns")} turni in più.`),
    build: (p) => ({ arrive: (g) => extendZoneMatch(g, n(p, "turns")) }),
  },
  {
    code: "arrive_reveal_first",
    moment: "arrive",
    label: "Ti svela per primo",
    params: [],
    text: () => "Il prossimo turno le tue carte si svelano per prime.",
    build: () => ({ arrive: (g, self) => addMark(g, { kind: "reveal_first", side: self.side, turn: g.s.turn + 1 }) }),
  },
  {
    code: "arrive_peek",
    moment: "arrive",
    label: "Fa vedere qualcosa",
    params: [
      choice("what", "Cosa", [
        { value: "hand", label: "la mano dell'avversario" },
        { value: "hand2", label: "2 carte a caso della mano dell'avversario" },
        { value: "threat", label: "la prossima Minaccia coperta" },
        { value: "deck3", label: "le prime 3 carte del mazzo dell'avversario" },
      ]),
    ],
    text: (p) =>
      ({
        hand: "Guarda la mano dell'avversario.",
        hand2: "Guarda 2 carte a caso della mano dell'avversario.",
        threat: "Guarda la prossima Minaccia ancora coperta.",
        deck3: "Guarda le prime 3 carte del mazzo dell'avversario.",
      })[s(p, "what")] ?? "",
    build: (p) => ({
      arrive: (g, self) => {
        const what = s(p, "what");
        if (what === "hand") seeWholeHand(g, self);
        else if (what === "hand2") seeRandomHandCards(g, self, 2);
        else if (what === "threat") peekNextThreat(g, self);
        else seeDeckTop(g, self, 3, false);
      },
    }),
  },

  // --- Sempre ---------------------------------------------------------------------------------
  {
    code: "ongoing_self",
    moment: "ongoing",
    label: "Più (o meno) Presenza a una condizione",
    params: [num("amount", "Quanto (anche negativo)", -5, 10, 2), choice("cond", "Quando", CONDITIONS, "winning")],
    text: (p) => `${signed(n(p, "amount"))} Presenza${when(p)}.`,
    build: (p) => ({
      ongoing: (g, self, add) => {
        if (holds(g, self, s(p, "cond"))) add(self, n(p, "amount"));
      },
    }),
  },
  {
    code: "ongoing_per",
    moment: "ongoing",
    label: "Presenza per ogni…",
    params: [
      num("amount", "Quanto ciascuna", 1, 5, 1),
      choice("per", "Per ogni", [
        { value: "ally_here", label: "altra tua carta qui" },
        { value: "foe_here", label: "carta avversaria qui" },
        { value: "ally_all", label: "altra tua carta in gioco" },
        { value: "eliminated", label: "tua carta eliminata" },
        { value: "discarded", label: "carta nei tuoi scarti" },
        { value: "led", label: "quartiere che conduci" },
      ]),
    ],
    text: (p) =>
      `+${n(p, "amount")} Presenza per ogni ${labelOf(
        [
          { value: "ally_here", label: "altra tua carta qui" },
          { value: "foe_here", label: "carta avversaria qui" },
          { value: "ally_all", label: "altra tua carta in gioco" },
          { value: "eliminated", label: "tua carta eliminata" },
          { value: "discarded", label: "carta nei tuoi scarti" },
          { value: "led", label: "quartiere che conduci (senza contare gli effetti «Sempre»)" },
        ],
        s(p, "per"),
      )}.`,
    build: (p) => ({
      ongoing: (g, self, add) => {
        const per = s(p, "per");
        const count =
          per === "ally_here" ? allies(g, self, true).length
          : per === "foe_here" ? foes(g, self, true).length
          : per === "ally_all" ? allies(g, self, false).length
          : per === "eliminated" ? g.s.sides[self.side].eliminated.length
          : per === "discarded" ? g.s.sides[self.side].discarded.length
          : g.s.districts.filter((_, z) => leadsOnBase(g, self.side, z)).length;
        if (count > 0) add(self, n(p, "amount") * count);
      },
    }),
  },
  {
    code: "ongoing_allies",
    moment: "ongoing",
    label: "Rinforza le tue carte",
    params: [num("amount", "Quanto", 1, 5, 1), choice("scope", "Quali", [{ value: "here", label: "le altre tue carte qui" }, { value: "all", label: "tutte le altre tue carte" }]), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `${s(p, "scope") === "here" ? "Le altre tue carte qui" : "Tutte le altre tue carte"} hanno +${n(p, "amount")} Presenza${when(p)}.`,
    build: (p) => ({
      ongoing: (g, self, add) => {
        if (!holds(g, self, s(p, "cond"))) return;
        for (const u of allies(g, self, s(p, "scope") === "here")) add(u, n(p, "amount"));
      },
    }),
  },
  {
    code: "ongoing_foes",
    moment: "ongoing",
    label: "Indebolisce le carte avversarie",
    params: [num("amount", "Quanto", 1, 5, 1), choice("scope", "Quali", [{ value: "here", label: "le carte avversarie qui" }, { value: "all", label: "tutte le carte avversarie" }]), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `${s(p, "scope") === "here" ? "Le carte avversarie qui" : "Tutte le carte avversarie"} hanno −${n(p, "amount")} Presenza${when(p)}.`,
    build: (p) => ({
      ongoing: (g, self, add) => {
        if (!holds(g, self, s(p, "cond"))) return;
        for (const u of foes(g, self, s(p, "scope") === "here")) add(u, -n(p, "amount"));
      },
    }),
  },
  {
    code: "ongoing_protect",
    moment: "ongoing",
    label: "Protegge",
    params: [
      choice("from", "Da cosa", [
        { value: "eliminate", label: "dall'eliminazione (e dall'esilio)" },
        { value: "move", label: "dagli spostamenti" },
        { value: "weaken", label: "dalla perdita di Presenza" },
        { value: "control", label: "dal cambio di lato" },
        { value: "all", label: "da tutto questo" },
      ]),
      choice("who", "Chi", [{ value: "self", label: "questa carta" }, { value: "allies_here", label: "le tue carte qui" }]),
    ],
    text: (p) => {
      const what = { eliminate: "eliminate", move: "spostate", weaken: "indebolite", control: "portate dall'altra parte", all: "eliminate, spostate, indebolite né portate dall'altra parte" }[s(p, "from")] ?? "";
      const single = { eliminate: "eliminata", move: "spostata", weaken: "indebolita", control: "portata dall'altra parte", all: "eliminata, spostata, indebolita né portata dall'altra parte" }[s(p, "from")] ?? "";
      return s(p, "who") === "self" ? `Questa carta non può essere ${single} dall'avversario.` : `Le tue carte qui non possono essere ${what} dall'avversario.`;
    },
    build: (p) => {
      const from = s(p, "from");
      const covers = (self: ZoneUnit, target: ZoneUnit) => (s(p, "who") === "self" ? target === self : target.side === self.side && target.zone === self.zone);
      return {
        guard: (_g, self, action, target, by) => by !== null && by !== self.side && covers(self, target) && (from === "all" || from === action),
        guardLoss: (_g, self, target, delta, by) => (by !== null && by !== self.side && covers(self, target) && (from === "all" || from === "weaken") ? 0 : delta),
      };
    },
  },
  {
    code: "ongoing_lock",
    moment: "ongoing",
    label: "Chiude il quartiere all'avversario",
    params: [num("maxCost", "Carte di Costo fino a (9 = tutte)", 1, 9, 9)],
    text: (p) => (n(p, "maxCost") >= 9 ? "L'avversario non può giocare carte in questo quartiere." : `L'avversario non può giocare carte di Costo ${n(p, "maxCost")} o meno in questo quartiere.`),
    build: (p) => ({
      playRule: (_g, self, side, zone, card) => (side !== self.side && zone === self.zone && card.cost <= n(p, "maxCost") ? { blocked: true } : null),
    }),
  },
  {
    code: "ongoing_discount",
    moment: "ongoing",
    label: "Sconto nel quartiere",
    params: [num("amount", "Quanto", 1, 3, 1)],
    text: (p) => `Le tue carte costano ${n(p, "amount")} in meno in questo quartiere.`,
    build: (p) => ({ playRule: (_g, self, side, zone) => (side === self.side && zone === self.zone ? { costDelta: -n(p, "amount") } : null) }),
  },
  {
    code: "ongoing_tiebreak",
    moment: "ongoing",
    label: "Vince le parità",
    params: [],
    text: () => "Se questo quartiere è in parità, lo vinci tu.",
    build: () => ({ tieBreak: (_g, self) => self.side }),
  },

  // --- A fine turno ---------------------------------------------------------------------------
  {
    code: "end_grow",
    moment: "end_turn",
    label: "Cresce",
    params: [AMOUNT(1, 5), choice("cond", "Quando", CONDITIONS, "losing")],
    text: (p) => `A fine turno: +${n(p, "amount")} Presenza${when(p)}.`,
    build: (p) => ({
      endTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "end_weaken",
    moment: "end_turn",
    label: "Toglie Presenza",
    params: [choice("target", "A chi", FOE_TARGETS.filter((o) => o.value !== "foe_chosen_here"), "foe_random_here"), AMOUNT(1, 5)],
    text: (p) => `A fine turno: −${n(p, "amount")} Presenza a ${labelOf(FOE_TARGETS, s(p, "target"))}.`,
    build: (p) => ({
      endTurn: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), () => {})) changePresence(g, u, -n(p, "amount"), self);
      },
    }),
  },
  {
    code: "end_draw",
    moment: "end_turn",
    label: "Pesca",
    params: [choice("cond", "Quando", CONDITIONS, "winning")],
    text: (p) => `A fine turno${when(p)}: pesca una carta.`,
    build: (p) => ({
      endTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) drawCard(g, self.side);
      },
    }),
  },

  // --- A inizio turno -------------------------------------------------------------------------
  {
    code: "start_grow",
    moment: "start_turn",
    label: "Cresce",
    params: [AMOUNT(1, 5), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `A inizio turno: +${n(p, "amount")} Presenza${when(p)}.`,
    build: (p) => ({
      startTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "start_charge",
    moment: "start_turn",
    label: "Carica in più",
    params: [num("amount", "Quanta", 1, 2, 1), choice("cond", "Quando", CONDITIONS, "losing")],
    text: (p) => `A inizio turno${when(p)}: +${n(p, "amount")} Carica in quel turno.`,
    build: (p) => ({
      startTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) addCharge(g, self.side, n(p, "amount"));
      },
    }),
  },

  // --- Reazioni -------------------------------------------------------------------------------
  {
    code: "react_ally_played",
    moment: "react",
    label: "Quando giochi un'altra carta",
    params: [AMOUNT(1, 3), choice("where", "Dove", [{ value: "here", label: "qui" }, { value: "all", label: "ovunque" }])],
    text: (p) => `Quando giochi un'altra carta${s(p, "where") === "here" ? " in questo quartiere" : ""}: +${n(p, "amount")} Presenza.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "arrived" || ev.unit === self || ev.unit.side !== self.side || !ev.unit.code) return;
        if (s(p, "where") === "here" && ev.unit.zone !== self.zone) return;
        changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_foe_played",
    moment: "react",
    label: "Quando l'avversario gioca qui",
    params: [AMOUNT(1, 3), choice("mode", "Cosa succede", [{ value: "grow", label: "questa carta cresce" }, { value: "weaken", label: "quella carta si indebolisce" }])],
    text: (p) =>
      s(p, "mode") === "grow"
        ? `Quando l'avversario gioca una carta in questo quartiere: +${n(p, "amount")} Presenza.`
        : `Quando l'avversario gioca una carta in questo quartiere: quella carta ha −${n(p, "amount")} Presenza.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone) return;
        if (s(p, "mode") === "grow") changePresence(g, self, n(p, "amount"), self);
        else changePresence(g, ev.unit, -n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_eliminated",
    moment: "react",
    label: "Quando viene eliminata",
    params: [
      choice("mode", "Cosa succede", [
        { value: "hand", label: "torna in mano più forte" },
        { value: "revive", label: "torna in gioco qui più forte" },
        { value: "tokens", label: "lascia pedine" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) =>
      s(p, "mode") === "hand"
        ? `Quando viene eliminata: torna nella tua mano con +${n(p, "amount")} Presenza.`
        : s(p, "mode") === "revive"
          ? `Quando viene eliminata: torna in gioco in questo quartiere con +${n(p, "amount")} Presenza.`
          : `Quando viene eliminata: lascia ${n(p, "amount") === 1 ? "una pedina" : `${n(p, "amount")} pedine`} da 2 Presenza in questo quartiere.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "eliminated" || ev.unit !== self) return;
        const st = g.s.sides[self.side];
        const card = cardOfUnit(self);
        if (s(p, "mode") === "tokens") {
          for (let i = 0; i < n(p, "amount"); i++) addToken(g, self.side, ev.zone, "Pedina", 2);
          return;
        }
        if (!card || !st.eliminated.includes(self)) return;
        const back = s(p, "mode") === "hand" ? addToHand(g, self.side, card, 0, n(p, "amount")) : putIntoPlay(g, self.side, ev.zone, card, n(p, "amount"));
        if (back) st.eliminated = st.eliminated.filter((u) => u !== self);
      },
    }),
  },
  {
    code: "react_ally_eliminated",
    moment: "react",
    label: "Quando un'altra tua carta viene eliminata",
    params: [AMOUNT(2, 5)],
    text: (p) => `Quando un'altra tua carta viene eliminata: +${n(p, "amount")} Presenza.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type === "eliminated" && ev.unit !== self && ev.unit.side === self.side) changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_moved",
    moment: "react",
    label: "Quando viene spostata",
    params: [AMOUNT(2, 5)],
    text: (p) => `Ogni volta che viene spostata: +${n(p, "amount")} Presenza.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type === "moved" && ev.unit === self) changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_discard",
    moment: "react",
    label: "Quando scarti una carta",
    params: [AMOUNT(1, 3)],
    text: (p) => `Quando scarti una carta: +${n(p, "amount")} Presenza.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type === "discarded" && ev.side === self.side) changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },

  // --- All'attivazione ------------------------------------------------------------------------
  {
    code: "activate_presence",
    moment: "activate",
    label: "Dà Presenza",
    params: [choice("target", "A chi", ALLY_TARGETS), AMOUNT(3)],
    text: (p) => `Attivazione: ${presenceText(n(p, "amount"), s(p, "target"), ALLY_TARGETS)}`,
    build: (p) => ({
      activate: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void changePresence(copy, t, n(p, "amount"), t))) changePresence(g, u, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "activate_eliminate",
    moment: "activate",
    label: "Elimina una carta",
    params: [choice("target", "Quale", FOE_ONE, "foe_weakest_here"), num("max", "Solo se ha Presenza fino a (0 = qualsiasi)", 0, 20, 5)],
    text: (p) => `Attivazione: elimina ${labelOf(FOE_ONE, s(p, "target"))}${upTo(n(p, "max"))}.`,
    build: (p) => ({
      activate: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void eliminate(copy, t, self.side), fitsMax(g, n(p, "max")))) eliminate(g, u, self.side);
      },
    }),
  },
  {
    code: "activate_move_self",
    moment: "activate",
    label: "Si sposta",
    params: [num("amount", "Presenza in più dopo lo spostamento", 0, 5, 0)],
    text: (p) => `Attivazione: spostala in un altro quartiere a tua scelta${n(p, "amount") > 0 ? `, poi +${n(p, "amount")} Presenza` : ""}.`,
    build: (p) => ({
      canActivate: (g, self) => g.s.districts.some((_, z) => canMoveTo(g, self, z, self.side)),
      activate: (g, self) => {
        const zones = g.s.districts.map((_, z) => z).filter((z) => canMoveTo(g, self, z, self.side));
        const zone = bestOption(g, self.side, zones, (copy, z) => {
          const u = unitByUid(copy, self.uid);
          if (u && moveUnit(copy, u, z, self.side)) changePresence(copy, u, n(p, "amount"), u);
        }, true);
        if (zone !== null && moveUnit(g, self, zone, self.side)) changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "activate_draw",
    moment: "activate",
    label: "Pesca carte",
    params: [num("count", "Quante", 1, 3, 2)],
    text: (p) => `Attivazione: pesca ${n(p, "count") === 1 ? "una carta" : `${n(p, "count")} carte`}.`,
    build: (p) => ({
      activate: (g, self) => {
        for (let i = 0; i < n(p, "count"); i++) drawCard(g, self.side);
      },
    }),
  },
  {
    code: "activate_charge",
    moment: "activate",
    label: "Carica del prossimo turno",
    params: [num("amount", "Quanta", 1, 4, 2)],
    text: (p) => `Attivazione: il prossimo turno hai +${n(p, "amount")} Carica.`,
    build: (p) => ({ activate: (g, self) => addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: n(p, "amount") }) }),
  },

  // --- Inizio partita, scarto, obiettivo -----------------------------------------------------
  {
    code: "game_start_in_hand",
    moment: "game_start",
    label: "Parte nella mano iniziale",
    params: [],
    text: () => "Inizi la partita con questa carta in mano.",
    build: () => ({
      gameStart: (g, side, card) => {
        const st = g.s.sides[side];
        st.deck = [card, ...st.deck.filter((c) => c !== card)];
      },
    }),
  },
  {
    code: "discard_into_play",
    moment: "discard",
    label: "Entra in gioco quando viene scartata",
    params: [num("amount", "Presenza in più", 0, 5, 2)],
    text: (p) => `Quando viene scartata: entra in gioco in un quartiere a caso dove hai posto${n(p, "amount") > 0 ? `, con +${n(p, "amount")} Presenza` : ""}.`,
    build: (p) => ({
      discarded: (g, side, card) => {
        const zone = atRandom(g, g.s.districts.map((_, z) => z).filter((z) => freeSlots(g, z, side) > 0));
        if (zone === null || !takeFromDiscard(g, side, card)) return;
        putIntoPlay(g, side, zone, card, n(p, "amount"));
      },
    }),
  },
  {
    code: "discard_back_to_hand",
    moment: "discard",
    label: "Torna in mano quando viene scartata",
    params: [num("amount", "Presenza in più", 0, 5, 2)],
    text: (p) => `Quando viene scartata: torna nella tua mano${n(p, "amount") > 0 ? ` con +${n(p, "amount")} Presenza` : ""}.`,
    build: (p) => ({
      discarded: (g, side, card, from) => {
        if (from !== "hand" || g.s.sides[side].hand.length >= g.s.rules.handLimit || !takeFromDiscard(g, side, card)) return;
        addToHand(g, side, card, 0, n(p, "amount"));
      },
    }),
  },
  {
    code: "objective",
    moment: "objective",
    label: "Obiettivo con ricompensa",
    params: [
      choice("goal", "Obiettivo", [
        { value: "led", label: "condurre almeno N quartieri" },
        { value: "in_play", label: "avere almeno N carte in gioco" },
        { value: "hand", label: "avere almeno N carte in mano" },
        { value: "eliminated", label: "avere almeno N tue carte eliminate" },
      ]),
      num("goalCount", "N", 1, 12, 2),
      choice("reward", "Ricompensa", [
        { value: "charge", label: "Carica in più per sempre" },
        { value: "draw", label: "pescare carte" },
        { value: "presence", label: "Presenza a tutte le tue carte in gioco" },
      ]),
      num("amount", "Quanto", 1, 3, 1),
    ],
    text: (p) => {
      const c = n(p, "goalCount");
      const goal =
        { led: `condurre ${c} quartier${c === 1 ? "e" : "i"}`, in_play: `avere ${c} carte in gioco`, hand: `avere ${c} carte in mano`, eliminated: `avere ${c} tue carte eliminate` }[s(p, "goal")] ?? "";
      const a = n(p, "amount");
      const reward =
        { charge: `da ora hai +${a} Carica in ogni turno`, draw: `pesca ${a === 1 ? "una carta" : `${a} carte`}`, presence: `+${a} Presenza a tutte le tue carte in gioco` }[s(p, "reward")] ?? "";
      return `Obiettivo (in mano o in gioco, a fine turno): ${goal}. Ricompensa, una volta: ${reward}.`;
    },
    build: (p) => ({
      objective: {
        done: (g, side) => {
          const c = n(p, "goalCount");
          const goal = s(p, "goal");
          if (goal === "led") return zonesLed(g, side) >= c;
          if (goal === "in_play") return unitsOf(g, side).length >= c;
          if (goal === "hand") return g.s.sides[side].hand.length >= c;
          return g.s.sides[side].eliminated.length >= c;
        },
        reward: (g, side) => {
          const a = n(p, "amount");
          if (s(p, "reward") === "charge") addLastingCharge(g, side, a);
          else if (s(p, "reward") === "draw") for (let i = 0; i < a; i++) drawCard(g, side);
          else for (const u of unitsOf(g, side)) changePresence(g, u, a, null);
        },
      },
    }),
  },
];

function randomOtherZoneExists(g: ZoneGame, u: ZoneUnit, by: Side): boolean {
  return g.s.districts.some((_, z) => canMoveTo(g, u, z, by));
}

const BY_CODE = new Map(ZONE_EFFECT_TEMPLATES.map((t) => [t.code, t]));

export function zoneEffectTemplate(code: string): ZoneEffectTemplate | null {
  return BY_CODE.get(code) ?? null;
}

/** The values a template starts with. */
export function defaultZoneParams(template: ZoneEffectTemplate): Params {
  return Object.fromEntries(template.params.map((p) => [p.key, p.default]));
}

/**
 * A spec as it comes from the database or the editor, checked: a known template, each value of
 * the right kind and in its range (missing ones take the default, unknown ones are refused).
 * Throws on anything else.
 */
export function checkZoneEffectSpec(value: unknown): ZoneEffectSpec {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid effect");
  const { template: code, params } = value as { template?: unknown; params?: unknown };
  const template = typeof code === "string" ? zoneEffectTemplate(code) : null;
  if (!template) throw new Error("unknown effect template");
  const given = params === undefined || params === null ? {} : params;
  if (typeof given !== "object" || Array.isArray(given)) throw new Error("invalid effect values");
  const out: Params = {};
  for (const key of Object.keys(given)) if (!template.params.some((p) => p.key === key)) throw new Error(`unknown effect value ${key}`);
  for (const def of template.params) {
    const v = (given as Record<string, unknown>)[def.key];
    if (v === undefined) {
      out[def.key] = def.default;
    } else if (def.kind === "number") {
      if (!Number.isInteger(v) || (v as number) < def.min || (v as number) > def.max) throw new Error(`invalid effect value ${def.key}`);
      out[def.key] = v as number;
    } else {
      if (typeof v !== "string" || !def.options.some((o) => o.value === v)) throw new Error(`invalid effect value ${def.key}`);
      out[def.key] = v;
    }
  }
  return { template: template.code, params: out };
}

/** The text on the card for a spec; null for «Nessun effetto». */
export function describeZoneEffectSpec(spec: ZoneEffectSpec): string | null {
  const template = zoneEffectTemplate(spec.template);
  if (!template || template.code === "none") return null;
  return template.text(spec.params);
}

/** The moment a spec's effect acts in. */
export function zoneEffectSpecMoment(spec: ZoneEffectSpec): ZoneTemplateMoment | null {
  return zoneEffectTemplate(spec.template)?.moment ?? null;
}

/**
 * A card's effects as they come from the database or the editor, checked: a list of 1 to
 * ZONE_MAX_CARD_EFFECTS specs (a single spec reads as a list of one), each as checkZoneEffectSpec
 * wants it or «own» without values; «none» only alone, «own» at most once, at most one «Attiva» and
 * one «Obiettivo». Throws on anything else.
 */
export function checkZoneCardEffect(value: unknown): ZoneEffectSpec[] {
  const list = Array.isArray(value) ? value : [value];
  if (list.length === 0 || list.length > ZONE_MAX_CARD_EFFECTS) throw new Error("invalid effect count");
  const specs = list.map((item) => {
    if (item && typeof item === "object" && !Array.isArray(item) && (item as { template?: unknown }).template === ZONE_OWN_EFFECT) {
      const params = (item as { params?: unknown }).params;
      if (params !== undefined && params !== null && (typeof params !== "object" || Array.isArray(params) || Object.keys(params).length > 0)) throw new Error("invalid effect values");
      return { template: ZONE_OWN_EFFECT, params: {} };
    }
    return checkZoneEffectSpec(item);
  });
  if (specs.length > 1) {
    const count = (test: (spec: ZoneEffectSpec) => boolean) => specs.filter(test).length;
    if (count((x) => x.template === "none") > 0) throw new Error("no effect among others");
    if (count((x) => x.template === ZONE_OWN_EFFECT) > 1) throw new Error("own effect twice");
    if (count((x) => zoneEffectTemplate(x.template)?.moment === "activate") > 1) throw new Error("two activations");
    if (count((x) => zoneEffectTemplate(x.template)?.moment === "objective") > 1) throw new Error("two objectives");
  }
  return specs;
}

/** One effect of a card as the players read it: when it acts and what it does. */
export type ZoneEffectPart = { moment: string | null; text: string };

/**
 * The texts on a card with these effects, in order (empty: no effect). «own» is the card's own
 * text (ZONE_CARD_PROPOSALS); null specs: the card's own effect alone.
 */
export function describeZoneCardEffect(code: string, specs: ZoneEffectSpec[] | null): ZoneEffectPart[] {
  const own = ZONE_CARD_PROPOSALS[code];
  const ownPart = own?.text ? [{ moment: own.when ?? null, text: own.text }] : [];
  if (!specs) return ownPart;
  return specs.flatMap((spec) => {
    if (spec.template === ZONE_OWN_EFFECT) return ownPart;
    const text = describeZoneEffectSpec(spec);
    const moment = zoneEffectSpecMoment(spec);
    return text ? [{ moment: moment === "none" ? null : moment, text }] : [];
  });
}

/**
 * Several effects acting as one card's: each hook runs those of every part, in order. Guards
 * hold if any part holds; losses pass through each part's guard; play rules add up their cost
 * changes (one block blocks); the first tie-break that names a side wins; the lowest cap holds.
 * The activation is one (once per match) and runs the parts that may act then; objectives must
 * all be done for their rewards to run.
 */
export function mergeZoneEffects(parts: ZoneEffect[]): ZoneEffect {
  if (parts.length === 1) return parts[0];
  const all = <K extends keyof ZoneEffect>(key: K) => parts.filter((p) => p[key] !== undefined && p[key] !== false);
  const out: ZoneEffect = {};
  const moments = parts.map((p) => p.moment).filter((m): m is string => !!m);
  // A card with a «Sempre» part counts as a «Sempre» card (the effects that look for them).
  if (moments.length > 0) out.moment = moments.includes("ongoing") ? "ongoing" : moments[0];
  const arrive = all("arrive");
  if (arrive.length) out.arrive = (g, self) => arrive.forEach((p) => p.arrive!(g, self));
  const ongoing = all("ongoing");
  if (ongoing.length) out.ongoing = (g, self, add) => ongoing.forEach((p) => p.ongoing!(g, self, add));
  const endTurn = all("endTurn");
  if (endTurn.length) out.endTurn = (g, self) => endTurn.forEach((p) => p.endTurn!(g, self));
  const startTurn = all("startTurn");
  if (startTurn.length) out.startTurn = (g, self) => startTurn.forEach((p) => p.startTurn!(g, self));
  const activate = all("activate");
  if (activate.length) {
    const may = (p: ZoneEffect, g: ZoneGame, self: ZoneUnit) => !p.canActivate || p.canActivate(g, self);
    out.activate = (g, self) => activate.forEach((p) => may(p, g, self) && p.activate!(g, self));
    if (activate.every((p) => p.canActivate)) out.canActivate = (g, self) => activate.some((p) => may(p, g, self));
  }
  const react = all("react");
  if (react.length) out.react = (g, self, event) => react.forEach((p) => p.react!(g, self, event));
  const gameStart = all("gameStart");
  if (gameStart.length) out.gameStart = (g, side, card) => gameStart.forEach((p) => p.gameStart!(g, side, card));
  const discarded = all("discarded");
  if (discarded.length) out.discarded = (g, side, card, from) => discarded.forEach((p) => p.discarded!(g, side, card, from));
  const objectives = all("objective").map((p) => p.objective!);
  if (objectives.length) {
    out.objective = {
      done: (g, side, card, unit) => objectives.every((o) => o.done(g, side, card, unit)),
      reward: (g, side, card, unit) => objectives.forEach((o) => o.reward(g, side, card, unit)),
    };
  }
  const guardLoss = all("guardLoss");
  if (guardLoss.length) out.guardLoss = (g, self, target, delta, by) => guardLoss.reduce((d, p) => p.guardLoss!(g, self, target, d, by), delta);
  const guard = all("guard");
  if (guard.length) out.guard = (g, self, action, target, by) => guard.some((p) => p.guard!(g, self, action, target, by));
  const guardInto = all("guardInto");
  if (guardInto.length) out.guardInto = (g, self, zone, by) => guardInto.some((p) => p.guardInto!(g, self, zone, by));
  const playRule = all("playRule");
  if (playRule.length) {
    out.playRule = (g, self, side, zone, card) => {
      let blocked = false;
      let costDelta = 0;
      let any = false;
      for (const p of playRule) {
        const rule = p.playRule!(g, self, side, zone, card);
        if (!rule) continue;
        any = true;
        if (rule.blocked) blocked = true;
        costDelta += rule.costDelta ?? 0;
      }
      if (!any) return null;
      return { ...(blocked ? { blocked } : {}), ...(costDelta ? { costDelta } : {}) };
    };
  }
  const tieBreak = all("tieBreak");
  if (tieBreak.length) {
    out.tieBreak = (g, self, zone) => {
      for (const p of tieBreak) {
        const side = p.tieBreak!(g, self, zone);
        if (side) return side;
      }
      return null;
    };
  }
  const hides = all("hides");
  if (hides.length) out.hides = (g, self, unit) => hides.some((p) => p.hides!(g, self, unit));
  if (parts.some((p) => p.fixed)) out.fixed = true;
  if (parts.some((p) => p.enterFull)) out.enterFull = true;
  if (parts.some((p) => p.doublesOngoing)) out.doublesOngoing = true;
  const caps = parts.map((p) => p.capOpponents).filter((c): c is number => c !== undefined);
  if (caps.length) out.capOpponents = Math.min(...caps);
  return out;
}

/**
 * The effects of a match: the engine's own, with the cards that have specs using them instead
 * («own» keeps the engine's own among them; «Nessun effetto»: no effect at all). Specs that do
 * not check out are left aside: the card keeps its own effect.
 */
export function zoneEffectsWithSpecs(base: ZoneEffects, specs: Record<string, ZoneCardEffect> | undefined): ZoneEffects {
  if (!specs || Object.keys(specs).length === 0) return base;
  const out: ZoneEffects = { ...base };
  for (const [code, raw] of Object.entries(specs)) {
    let list: ZoneEffectSpec[];
    try {
      list = checkZoneCardEffect(raw);
    } catch {
      continue;
    }
    const parts: ZoneEffect[] = [];
    for (const spec of list) {
      if (spec.template === "none") continue;
      if (spec.template === ZONE_OWN_EFFECT) {
        const own = base[code];
        if (!own) continue;
        const when = ZONE_CARD_PROPOSALS[code]?.when;
        parts.push(list.length > 1 && when && !own.moment ? { ...own, moment: when } : own);
        continue;
      }
      const template = zoneEffectTemplate(spec.template)!;
      parts.push({ ...template.build(spec.params), moment: template.moment });
    }
    if (parts.length === 0) delete out[code];
    else out[code] = mergeZoneEffects(parts);
  }
  return out;
}
