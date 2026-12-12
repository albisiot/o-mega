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
  addToDeck,
  addToHand,
  addToken,
  adjacentDistricts,
  destroyZone,
  doublingHalves,
  handPickForced,
  symmetricSides,
  absorb,
  atRandom,
  basePresence,
  baseTotal,
  canMoveTo,
  cardOfUnit,
  changePresence,
  changeSide,
  computeBoard,
  zoneLeaders,
  discardFromDeck,
  discardFromHand,
  drawCard,
  eliminate,
  effectOf,
  exile,
  exileCard,
  extendZoneMatch,
  freeSlots,
  hasFamily,
  isInPlay,
  isHiddenFrom,
  leadsOnBase,
  log,
  moveUnit,
  presenceOf,
  putIntoPlay,
  randomPoolCard,
  returnToHand,
  shuffleZoneDeck,
  silence,
  strongest,
  takeCards,
  takeFromDiscard,
  threatRequires,
  transform,
  triggerActivation,
  unitsIn,
  unitsOf,
  unspentCharge,
  zonesLed,
  zoneTotal,
  type ZoneCard,
  type ZoneEffect,
  type ZoneEffects,
  type ZoneEvent,
  type ZoneGame,
  type ZoneHandCard,
  type ZoneUnit,
} from "./zones.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { peekNextThreat, seeDeckTop, seeRandomHandCards, seeWholeHand } from "./zones-intel.ts";

/** A card's effect as the admin set it: a template and its values. */
/**
 * One effect: a template and its values. `after: "objective"`: it counts only once the card's
 * «Obiettivo» is done (another effect of the same card); an «All'arrivo» one acts when the objective
 * is done, or on arrival if it already was (ZONE_AFTER_OBJECTIVE_MOMENTS).
 */
export type ZoneEffectSpec = { template: string; params: Record<string, number | string>; after?: "objective"; on?: string };

/**
 * `on`: an «All'arrivo» effect that acts at another moment instead (ZoneEffectSpec.on):
 * «end_turn», «start_turn», «game_end», «react:<trigger>» (ZONE_REACT_TRIGGERS) or
 * «activate:<cost 0-6>:<turn|match>».
 */
export const ZONE_REACT_TRIGGERS: { value: string; label: string; text: string }[] = [
  { value: "ally_played_here", label: "quando giochi un'altra carta qui", text: "Ogni volta che giochi un'altra carta qui" },
  { value: "ally_played", label: "quando giochi un'altra carta", text: "Ogni volta che giochi un'altra carta" },
  { value: "foe_played_here", label: "quando l'avversario gioca una carta qui", text: "Ogni volta che l'avversario gioca una carta qui" },
  { value: "foe_played", label: "quando l'avversario gioca una carta", text: "Ogni volta che l'avversario gioca una carta" },
  { value: "ally_eliminated", label: "quando un'altra tua carta viene eliminata", text: "Ogni volta che un'altra tua carta viene eliminata" },
  { value: "foe_eliminated", label: "quando una carta avversaria viene eliminata", text: "Ogni volta che una carta avversaria viene eliminata" },
  { value: "moved", label: "quando questa carta viene spostata", text: "Ogni volta che viene spostata" },
  { value: "you_draw", label: "quando peschi una carta in più", text: "Ogni volta che peschi una carta (oltre a quella del turno)" },
  { value: "foe_draw", label: "quando l'avversario pesca una carta in più", text: "Ogni volta che l'avversario pesca una carta (oltre a quella del turno)" },
  { value: "discard", label: "quando scarti una carta", text: "Ogni volta che scarti una carta" },
  { value: "gained", label: "quando questa carta prende Presenza", text: "Ogni volta che prende Presenza" },
  { value: "lost", label: "quando questa carta perde Presenza", text: "Ogni volta che perde Presenza" },
];

/** The moment an `on` value stands for; null: not a valid one. */
export function zoneOnMoment(on: string): ZoneTemplateMoment | null {
  if (on === "end_turn" || on === "start_turn" || on === "game_end") return on;
  if (on.startsWith("react:")) return ZONE_REACT_TRIGGERS.some((x) => x.value === on.slice(6)) ? "react" : null;
  return /^activate:[0-6]:(turn|match)$/.test(on) ? "activate" : null;
}

/** The `on` an «All'arrivo» effect takes when the editor moves it to `moment`; null: it can't go there. */
export function zoneDefaultOn(moment: ZoneTemplateMoment): string | null {
  if (moment === "end_turn" || moment === "start_turn" || moment === "game_end") return moment;
  if (moment === "react") return `react:${ZONE_REACT_TRIGGERS[0].value}`;
  if (moment === "activate") return "activate:0:match";
  return null;
}

/** «Pesca…» → «pesca…», leaving a number, a sign or an abbreviation as it is. */
const lowerFirst = (text: string) => (/^[A-ZÈ]/.test(text) && !/^[A-Z]{2}/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

/** «A fine turno: …» and the like, for an «All'arrivo» text moved to `on`. */
function onText(on: string, text: string): string {
  const rest = lowerFirst(text);
  if (on === "end_turn") return `A fine turno: ${rest}`;
  if (on === "start_turn") return `All'inizio di ogni turno: ${rest}`;
  if (on === "game_end") return `A fine partita: ${rest}`;
  if (on.startsWith("react:")) return `${ZONE_REACT_TRIGGERS.find((x) => x.value === on.slice(6))?.text ?? "Ogni volta"}: ${rest}`;
  const [, cost, repeat] = on.split(":");
  const price = cost === "0" ? "gratis" : `costa ${cost} Carica`;
  return `Attivazione (${price}, una volta per ${repeat === "turn" ? "turno" : "partita"}): ${rest}`;
}

/** An «All'arrivo» effect built to act at `on` instead. A unit never reacts inside its own reaction. */
function movedEffect(effect: ZoneEffect, on: string): ZoneEffect {
  const arrive = effect.arrive;
  if (!arrive) return {};
  const moment = zoneOnMoment(on)!;
  if (on === "end_turn") return { moment, endTurn: arrive };
  if (on === "start_turn") return { moment, startTurn: arrive };
  if (on === "game_end") return { moment, gameEnd: arrive };
  if (on.startsWith("activate:")) {
    const [, cost, repeat] = on.split(":");
    return { moment, activate: arrive, ...(Number(cost) > 0 ? { activateCost: Number(cost) } : {}), activateEachTurn: repeat === "turn" };
  }
  const trigger = on.slice(6);
  const fires = (self: ZoneUnit, ev: ZoneEvent): boolean => {
    const mine = (u: ZoneUnit) => u.side === self.side;
    switch (trigger) {
      case "ally_played_here": return ev.type === "arrived" && ev.unit !== self && mine(ev.unit) && ev.unit.zone === self.zone && ev.unit.code !== null;
      case "ally_played": return ev.type === "arrived" && ev.unit !== self && mine(ev.unit) && ev.unit.code !== null;
      case "foe_played_here": return ev.type === "arrived" && !mine(ev.unit) && ev.unit.zone === self.zone && ev.unit.code !== null;
      case "foe_played": return ev.type === "arrived" && !mine(ev.unit) && ev.unit.code !== null;
      case "ally_eliminated": return ev.type === "eliminated" && ev.unit !== self && mine(ev.unit);
      case "foe_eliminated": return ev.type === "eliminated" && !mine(ev.unit);
      case "moved": return ev.type === "moved" && ev.unit === self;
      case "you_draw": return ev.type === "drawn" && ev.side === self.side && !ev.start;
      case "foe_draw": return ev.type === "drawn" && ev.side !== self.side && !ev.start;
      case "discard": return ev.type === "discarded" && ev.side === self.side;
      case "gained": return ev.type === "gained" && ev.unit === self;
      case "lost": return ev.type === "lost" && ev.unit === self;
      default: return false;
    }
  };
  return {
    moment,
    react: (g, self, ev) => {
      if (self.memo.reacting || !fires(self, ev) || !isInPlay(g, self)) return;
      self.memo.reacting = 1;
      try {
        arrive(g, self);
      } finally {
        delete self.memo.reacting;
      }
    },
  };
}

/** What a spec does, built (its moment included). */
function buildSpec(spec: ZoneEffectSpec, params = spec.params): ZoneEffect {
  const template = zoneEffectTemplate(spec.template)!;
  const built = { ...template.build(params), moment: template.moment };
  return spec.on ? movedEffect(built, spec.on) : built;
}

/** The moments of the effects that can wait for the card's «Obiettivo». */
export const ZONE_AFTER_OBJECTIVE_MOMENTS: readonly ZoneTemplateMoment[] = ["arrive", "ongoing", "end_turn", "start_turn", "react", "activate", "game_end"];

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
  | "none" | "arrive" | "ongoing" | "end_turn" | "start_turn" | "react" | "activate" | "game_start" | "discard" | "objective" | "hand"
  | "drawn" | "game_end";

export const ZONE_TEMPLATE_MOMENTS: { value: ZoneTemplateMoment; label: string }[] = [
  { value: "arrive", label: "All'arrivo" },
  { value: "ongoing", label: "Sempre" },
  { value: "end_turn", label: "A fine turno" },
  { value: "start_turn", label: "A inizio turno" },
  { value: "react", label: "Quando… (reazione)" },
  { value: "activate", label: "Attiva (all'attivazione)" },
  { value: "game_start", label: "Inizio partita" },
  { value: "discard", label: "Allo scarto" },
  { value: "drawn", label: "Alla pesca" },
  { value: "game_end", label: "Fine partita" },
  { value: "objective", label: "Obiettivo" },
  { value: "hand", label: "In mano (Costo e dove si gioca)" },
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
  { value: "foe_alone", label: "se qui l'avversario ha una sola carta" },
  { value: "foe_full", label: "se qui l'avversario ha tutti i posti pieni" },
  { value: "foe_played_here", label: "se l'avversario ha giocato qui in questo turno" },
  { value: "foe_not_played_here", label: "se l'avversario non ha giocato qui in questo turno" },
  { value: "center", label: "se è nel quartiere centrale" },
  { value: "unspent", label: "se ti è avanzata Carica" },
  { value: "foe_unspent", label: "se all'avversario è avanzata Carica" },
  { value: "drawn_this_turn", label: "se l'hai pescata in questo turno" },
  { value: "mixed_family", label: "se qui hai una carta di un'altra famiglia" },
  { value: "late", label: "dal turno 4 in poi" },
  { value: "objective_done", label: "se hai completato l'obiettivo di questa carta" },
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
  const theirs = unitsIn(g, self.zone, otherSide(self.side));
  if (cond === "foe_here") return theirs.length > 0;
  if (cond === "foe_alone") return theirs.length === 1;
  if (cond === "foe_full") return theirs.length >= g.s.rules.slots;
  // Played: a card (not a token) that arrived this turn; one that came by a move keeps its turn.
  const played = theirs.some((u) => u.code !== null && u.turn === g.s.turn);
  if (cond === "foe_played_here") return played;
  if (cond === "foe_not_played_here") return !played;
  if (cond === "center") return self.zone === Math.floor(g.s.districts.length / 2);
  if (cond === "unspent") return unspentCharge(g, self.side) > 0;
  if (cond === "foe_unspent") return unspentCharge(g, otherSide(self.side)) > 0;
  if (cond === "drawn_this_turn") return self.memo.drawnTurn === g.s.turn;
  if (cond === "mixed_family") return self.family !== null && mine.some((u) => u !== self && u.code !== null && !hasFamily(u, self.family!));
  if (cond === "late") return g.s.turn >= 4;
  if (cond === "objective_done") return self.code !== null && g.s.sides[self.side].objectives.includes(self.code);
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

/** A card of its own (a copy shares nothing with the one it copies). */
const copyOf = (card: ZoneCard): ZoneCard => ({ ...card, stats: { ...card.stats } });

/** «Un personaggio a caso con 0 Presenza»: a card from outside the decks that only takes up room; null if none. */
function dudCard(g: ZoneGame): ZoneCard | null {
  const card = randomPoolCard(g);
  return card ? { ...card, presence: 0 } : null;
}

const HAND_PICKS: Option[] = [
  { value: "random", label: "una carta a caso" },
  { value: "strongest", label: "la carta con più Presenza" },
  { value: "cheapest", label: "la carta con il Costo più basso" },
  { value: "priciest", label: "la carta con il Costo più alto" },
];

/** The card of `side`'s hand that `which` names, among those of Costo up to `maxCost` (9: any); ties: one at random. */
function pickHandCard(g: ZoneGame, side: Side, which0: string, maxCost: number): ZoneHandCard | null {
  const which = handPickForced(g, side) ? "strongest" : which0;
  const hand = g.s.sides[side].hand.filter((h) => maxCost >= 9 || h.card.cost <= maxCost);
  if (which === "random" || hand.length === 0) return atRandom(g, hand);
  const value = (h: ZoneHandCard) => (which === "strongest" ? h.card.presence + h.bonus : h.card.cost + h.costDelta) * (which === "cheapest" ? -1 : 1);
  const best = Math.max(...hand.map(value));
  return atRandom(g, hand.filter((h) => value(h) === best));
}

/** Puts `count` cards of a kind into `side`'s deck. `self`: the card that does it (for its copies). */
function addCardsToDeck(g: ZoneGame, side: Side, self: ZoneCard | null, what: string, count: number, where: "top" | "random"): void {
  for (let i = 0; i < count; i++) {
    const card = what === "copy" ? (self ? copyOf(self) : null) : what === "dud" ? dudCard(g) : randomPoolCard(g);
    if (card) addToDeck(g, side, card, where);
  }
  if (where === "random" && count > 0) shuffleZoneDeck(g, side);
}

const DECK_CARDS: Option[] = [
  { value: "random", label: "un personaggio a caso fuori dai mazzi" },
  { value: "dud", label: "un personaggio a caso con 0 Presenza (ingombra e basta)" },
  { value: "copy", label: "una copia di questa carta" },
];
const deckCards = (what: string, count: number) =>
  count === 1
    ? { random: "un personaggio a caso fuori dai mazzi", dud: "un personaggio a caso con 0 Presenza", copy: "una copia di questa carta" }[what] ?? ""
    : { random: `${count} personaggi a caso fuori dai mazzi`, dud: `${count} personaggi a caso con 0 Presenza`, copy: `${count} copie di questa carta` }[what] ?? "";
/** «Mescola … nel tuo mazzo» or «Metti … in cima al mazzo dell'avversario». */
function deckText(p: Params): string {
  const whose = s(p, "whose") === "you" ? "tuo mazzo" : "mazzo dell'avversario";
  const what = deckCards(s(p, "what"), n(p, "count"));
  return s(p, "where") === "top" ? `metti ${what} in cima al ${whose}` : `mescola ${what} nel ${whose}`;
}

/** Once a turn or once a match, as `limit` says: whether it may act now (and, if so, it counts as done). */
function withinLimit(g: ZoneGame, self: ZoneUnit, key: string, limit: string): boolean {
  if (limit === "turn") {
    if (self.memo[key] === g.s.turn) return false;
    self.memo[key] = g.s.turn;
  } else if (limit === "match") {
    if (self.memo[key]) return false;
    self.memo[key] = 1;
  }
  return true;
}
/**
 * Runs `self`'s reaction to a gain of Presenza with `self` marked: the gains it causes start no
 * further reactions to gains, so two such cards never feed each other for ever.
 */
function inGainChain(self: ZoneUnit, run: () => void): void {
  self.memo.gain_chain = 1;
  try {
    run();
  } finally {
    delete self.memo.gain_chain;
  }
}

const LIMITS: Option[] = [
  { value: "every", label: "ogni volta" },
  { value: "turn", label: "una volta per turno" },
  { value: "match", label: "una volta per partita" },
];
const limitText = (limit: string) => ({ turn: " (una volta per turno)", match: " (una volta per partita)" })[limit] ?? "";

const PER_OPTIONS: Option[] = [
  { value: "ally_here", label: "altra tua carta qui" },
  { value: "foe_here", label: "carta avversaria qui" },
  { value: "ally_all", label: "altra tua carta in gioco" },
  { value: "eliminated", label: "tua carta eliminata" },
  { value: "discarded", label: "carta nei tuoi scarti" },
  { value: "led", label: "quartiere che conduci" },
  { value: "full_zone", label: "quartiere pieno da entrambe le parti" },
  { value: "tokens", label: "pedina in gioco (di chiunque)" },
  { value: "zero", label: "carta in gioco con 0 Presenza (di chiunque)" },
  { value: "hand", label: "carta nella tua mano" },
  { value: "cost_here", label: "punto di Costo delle altre tue carte qui" },
  { value: "discard_presence", label: "punto di Presenza delle carte nei tuoi scarti" },
  { value: "arrive_cards", label: "altra tua carta «All'arrivo» giocata (in gioco o eliminata)" },
  { value: "ongoing_cards", label: "altra tua carta «Sempre» giocata (in gioco o eliminata)" },
  { value: "unique_cost", label: "tua carta in gioco con un Costo che nessun'altra tua carta ha" },
  { value: "foe_adjacent", label: "carta avversaria nei quartieri vicini" },
  { value: "drawn", label: "carta che peschi da quando è in gioco" },
  { value: "moved", label: "carta che si sposta da quando è in gioco" },
  { value: "covered", label: "carta coperta in gioco (di chiunque)" },
];
/** As the card says it (the editor's labels, a few with a word more). */
const PER_TEXTS: Option[] = PER_OPTIONS.map((o) => (o.value === "led" ? { ...o, label: "quartiere che conduci (senza contare gli effetti «Sempre»)" } : o));

/** When a card's effect acts: the EDITOR's template, else the card's own (zones-cards.ts). */
const momentOfCard = (g: ZoneGame, code: string | null) => (code ? (g.fx[code]?.moment ?? ZONE_CARD_PROPOSALS[code]?.when ?? null) : null);

/** Districts next to `zone` (the three are in a row: 0, 1, 2). */
const adjacentZones = adjacentDistricts;

const DOUBLE_TARGETS: Option[] = [
  ...ALLY_TARGETS,
  { value: "foe_strongest_here", label: "la carta avversaria più forte qui" },
  { value: "foe_chosen_here", label: "una carta avversaria qui, a tua scelta" },
  { value: "foes_here", label: "le carte avversarie qui" },
  { value: "everyone", label: "tutte le carte in gioco, tue e avversarie" },
];

const HAND_COST_PER: Option[] = [
  { value: "discarded", label: "carta scartata nella partita (da chiunque)" },
  { value: "turn", label: "turno già passato" },
  { value: "allies", label: "tua carta in gioco" },
  { value: "weakened", label: "tua carta in gioco che ha perso Presenza" },
  { value: "foes", label: "carta avversaria in gioco" },
  { value: "eliminated", label: "tua carta eliminata" },
  { value: "hand", label: "altra carta nella tua mano" },
  { value: "drawn", label: "carta che hai pescato dopo la mano iniziale" },
  { value: "returned", label: "carta tornata nella tua mano dal gioco in questa partita" },
  { value: "allies_cost", label: "tua carta in gioco di un certo Costo" },
  { value: "covered", label: "carta ancora coperta in gioco (di chiunque)" },
];
/** How many of HAND_COST_PER's `per` there are, for `card` in `side`'s hand (`costN`: «di un certo Costo»). */
function handCostCount(g: ZoneGame, side: Side, card: ZoneCard, per: string, costN: number): number {
  const st = g.s.sides[side];
  const cards = (s: Side) => unitsOf(g, s).filter((u) => u.code !== null);
  if (per === "discarded") return g.s.sides.a.discarded.length + g.s.sides.b.discarded.length;
  if (per === "turn") return Math.max(0, g.s.turn - 1);
  if (per === "allies") return cards(side).length;
  if (per === "weakened") return unitsOf(g, side).filter((u) => u.bonus < 0).length;
  if (per === "foes") return cards(otherSide(side)).length;
  if (per === "eliminated") return st.eliminated.length;
  if (per === "drawn") return st.counts?.drawn ?? 0;
  if (per === "returned") return st.counts?.returned ?? 0;
  if (per === "allies_cost") return cards(side).filter((u) => u.cost === costN).length;
  if (per === "covered") return g.s.units.filter((u) => isHiddenFrom(g, u, otherSide(u.side))).length;
  return st.hand.filter((h) => h.card !== card).length;
}

const MOVE_DESTS: Option[] = [
  { value: "random", label: "in un altro quartiere a caso" },
  { value: "weakest", label: "nel quartiere dove hai meno Presenza" },
  { value: "losing", label: "in un quartiere dove stai perdendo" },
];

/** Moves `self` to another district with room, as `dest` says (nowhere if none fits). */
function moveSelf(g: ZoneGame, self: ZoneUnit, dest: string): void {
  let zones = g.s.districts.map((_, z) => z).filter((z) => canMoveTo(g, self, z, self.side));
  if (dest === "losing") zones = zones.filter((z) => leadsOnBase(g, otherSide(self.side), z));
  if (dest === "weakest" && zones.length > 0) {
    const low = Math.min(...zones.map((z) => baseTotal(g, z, self.side)));
    zones = zones.filter((z) => baseTotal(g, z, self.side) === low);
  }
  const z = atRandom(g, zones);
  if (z !== null) moveUnit(g, self, z, self.side);
}

/** The cards of a hand a position names (left: the first; by_zone: like the district, left to right). */
function handByPosition(g: ZoneGame, hand: ZoneHandCard[], which: string, zone: number): ZoneHandCard[] {
  if (hand.length === 0) return [];
  const last = hand.length - 1;
  if (which === "left") return [hand[0]];
  if (which === "right") return [hand[last]];
  if (which === "ends") return last === 0 ? [hand[0]] : [hand[0], hand[last]];
  const zones = g.s.districts.length;
  const at = zone === 0 ? 0 : zone === zones - 1 ? last : Math.floor(last / 2);
  return [hand[at]];
}

const ZONE_WHERE: Option[] = [
  { value: "adjacent", label: "nei quartieri vicini" },
  { value: "left", label: "nel quartiere a sinistra" },
  { value: "right", label: "nel quartiere a destra" },
  { value: "here", label: "in questo quartiere" },
  { value: "others", label: "in tutti gli altri quartieri" },
];
/** The districts a «dove» names, seen from `zone`. */
function zonesAt(g: ZoneGame, zone: number, where: string): number[] {
  const all = g.s.districts.map((_, z) => z);
  if (where === "adjacent") return adjacentZones(g, zone);
  if (where === "left") return all.filter((z) => z === zone - 1);
  if (where === "right") return all.filter((z) => z === zone + 1);
  if (where === "here") return [zone];
  return all.filter((z) => z !== zone);
}

/** «Per ogni …»: how many there are now. Base presences only (it runs inside the ongoing effects). */
function perCount(g: ZoneGame, self: ZoneUnit, per: string): number {
  const st = g.s.sides[self.side];
  const mineEver = () => [...unitsOf(g, self.side), ...st.eliminated].filter((u) => u !== self && u.code !== null);
  switch (per) {
    case "ally_here": return allies(g, self, true).length;
    case "foe_here": return foes(g, self, true).length;
    case "ally_all": return allies(g, self, false).length;
    case "eliminated": return st.eliminated.length;
    case "discarded": return st.discarded.length;
    case "led": return g.s.districts.filter((_, z) => leadsOnBase(g, self.side, z)).length;
    case "full_zone": return g.s.districts.filter((_, z) => freeSlots(g, z, "a") <= 0 && freeSlots(g, z, "b") <= 0).length;
    case "tokens": return g.s.units.filter((u) => u.code === null).length;
    case "zero": return g.s.units.filter((u) => u !== self && basePresence(g, u) <= 0).length;
    case "hand": return st.hand.length;
    case "cost_here": return allies(g, self, true).reduce((sum, u) => sum + u.cost, 0);
    case "discard_presence": return st.discarded.reduce((sum, c) => sum + c.presence, 0);
    case "arrive_cards": return mineEver().filter((u) => momentOfCard(g, u.code) === "arrive").length;
    case "ongoing_cards": return mineEver().filter((u) => momentOfCard(g, u.code) === "ongoing").length;
    case "unique_cost": {
      const mine = unitsOf(g, self.side).filter((u) => u.code !== null);
      return mine.filter((u) => mine.filter((x) => x.cost === u.cost).length === 1).length;
    }
    case "foe_adjacent": return adjacentZones(g, self.zone).reduce((sum, z) => sum + unitsIn(g, z, otherSide(self.side)).length, 0);
    case "drawn": return self.memo.per_drawn ?? 0;
    case "moved": return self.memo.per_moved ?? 0;
    case "covered": return g.s.units.filter((u) => u !== self && isHiddenFrom(g, u, otherSide(u.side))).length;
    default: return 0;
  }
}

// ---------------------------------------------------------------------------------------------
// The templates

const AMOUNT = (def = 2, max = 10) => num("amount", "Quanto", 1, max, def);


/**
 * The goals of «Obiettivo»: N is `goalCount`. `unit` is the card in play, null while it is in the
 * hand (the goals about «questa carta» are then not met).
 */
const OBJECTIVE_GOALS: { value: string; label: string; text: (c: number) => string; done: (g: ZoneGame, side: Side, unit: ZoneUnit | null, c: number) => boolean }[] = (() => {
  const mine = (g: ZoneGame, side: Side) => unitsOf(g, side).filter((u) => u.code !== null);
  const most = (values: (string | number | null)[]) => {
    const counts = new Map<string | number, number>();
    for (const v of values) if (v !== null) counts.set(v, (counts.get(v) ?? 0) + 1);
    return Math.max(0, ...counts.values());
  };
  const cards = (c: number, what: string) => `${c} ${c === 1 ? "carta" : "carte"}${what}`;
  return [
    { value: "led", label: "condurre almeno N quartieri", text: (c) => `condurre ${c} quartier${c === 1 ? "e" : "i"}`, done: (g, side, _u, c) => zonesLed(g, side) >= c },
    { value: "led_more", label: "condurre più quartieri dell'avversario (N non conta)", text: () => "condurre più quartieri dell'avversario", done: (g, side) => zonesLed(g, side) > zonesLed(g, otherSide(side)) },
    { value: "led_center", label: "condurre il quartiere centrale (N non conta)", text: () => "condurre il quartiere centrale", done: (g, side) => zoneLeaders(g)[Math.floor(g.s.districts.length / 2)] === side },
    { value: "led_here", label: "condurre il quartiere di questa carta, in gioco (N non conta)", text: () => "condurre il quartiere di questa carta, con lei in gioco", done: (g, side, u) => !!u && zoneLeaders(g)[u.zone] === side },
    { value: "in_play", label: "avere almeno N carte in gioco", text: (c) => `avere ${cards(c, "")} in gioco`, done: (g, side, _u, c) => unitsOf(g, side).length >= c },
    { value: "zones_present", label: "avere carte in almeno N quartieri", text: (c) => `avere carte in ${c} quartier${c === 1 ? "e" : "i"}`, done: (g, side, _u, c) => g.s.districts.filter((_, z) => unitsIn(g, z, side).length > 0).length >= c },
    { value: "full_zone", label: "avere tutti i posti pieni in almeno N quartieri", text: (c) => `avere tutti i posti pieni in ${c} quartier${c === 1 ? "e" : "i"}`, done: (g, side, _u, c) => g.s.districts.filter((_, z) => unitsIn(g, z, side).length >= g.s.rules.slots).length >= c },
    { value: "tokens", label: "avere almeno N pedine in gioco", text: (c) => `avere ${c} pedin${c === 1 ? "a" : "e"} in gioco`, done: (g, side, _u, c) => unitsOf(g, side).filter((u) => u.code === null).length >= c },
    { value: "hand", label: "avere almeno N carte in mano", text: (c) => `avere ${cards(c, "")} in mano`, done: (g, side, _u, c) => g.s.sides[side].hand.length >= c },
    { value: "hand_low", label: "avere al massimo N carte in mano", text: (c) => `avere al massimo ${cards(c, "")} in mano`, done: (g, side, _u, c) => g.s.sides[side].hand.length <= c },
    { value: "deck_low", label: "avere al massimo N carte nel mazzo", text: (c) => `avere al massimo ${cards(c, "")} nel mazzo`, done: (g, side, _u, c) => g.s.sides[side].deck.length <= c },
    { value: "eliminated", label: "avere almeno N tue carte eliminate", text: (c) => `avere ${c} ${c === 1 ? "tua carta eliminata" : "tue carte eliminate"}`, done: (g, side, _u, c) => g.s.sides[side].eliminated.length >= c },
    { value: "foe_eliminated", label: "avere almeno N carte avversarie eliminate", text: (c) => `avere ${cards(c, " avversari" + (c === 1 ? "a eliminata" : "e eliminate"))}`, done: (g, side, _u, c) => g.s.sides[otherSide(side)].eliminated.length >= c },
    { value: "discarded", label: "avere scartato almeno N carte", text: (c) => `avere scartato ${cards(c, "")}`, done: (g, side, _u, c) => g.s.sides[side].discarded.length >= c },
    { value: "drawn", label: "avere pescato almeno N carte dopo la mano iniziale", text: (c) => `avere pescato ${cards(c, "")} dopo la mano iniziale`, done: (g, side, _u, c) => (g.s.sides[side].counts?.drawn ?? 0) >= c },
    { value: "returned", label: "avere avuto almeno N carte tornate in mano", text: (c) => `avere avuto ${cards(c, c === 1 ? " tornata" : " tornate")} in mano`, done: (g, side, _u, c) => (g.s.sides[side].counts?.returned ?? 0) >= c },
    { value: "charge", label: "avere almeno N Carica", text: (c) => `avere ${c} Carica`, done: (g, side, _u, c) => g.s.sides[side].charge >= c },
    { value: "unspent", label: "avere almeno N Carica avanzata", text: (c) => `avere ${c} Carica avanzata`, done: (g, side, _u, c) => unspentCharge(g, side) >= c },
    { value: "less_charge", label: "avere meno Carica dell'avversario (N non conta)", text: () => "avere meno Carica dell'avversario", done: (g, side) => g.s.sides[side].charge < g.s.sides[otherSide(side)].charge },
    { value: "turn", label: "arrivare al turno N", text: (c) => `arrivare al turno ${c}`, done: (g, _side, _u, c) => g.s.turn >= c },
    { value: "total", label: "avere almeno N Presenza in tutto", text: (c) => `avere ${c} Presenza in tutto`, done: (g, side, _u, c) => computeBoard(g).totals.reduce((sum, t) => sum + t[side], 0) >= c },
    { value: "zone_total", label: "avere almeno N Presenza in un quartiere", text: (c) => `avere ${c} Presenza in un quartiere`, done: (g, side, _u, c) => computeBoard(g).totals.some((t) => t[side] >= c) },
    { value: "strong", label: "avere in gioco una carta con almeno N Presenza", text: (c) => `avere in gioco una carta con ${c} Presenza`, done: (g, side, _u, c) => {
      const board = computeBoard(g);
      return unitsOf(g, side).some((u) => (board.presence.get(u.uid) ?? 0) >= c);
    } },
    { value: "doubled", label: "avere almeno N altre tue carte in gioco con almeno il doppio della loro Presenza scritta", text: (c) => `avere ${c} altr${c === 1 ? "a tua carta" : "e tue carte"} in gioco con almeno il doppio della loro Presenza scritta`, done: (g, side, unit, c) => {
      const board = computeBoard(g);
      return unitsOf(g, side).filter((u) => u !== unit && u.code !== null && u.base > 0 && (board.presence.get(u.uid) ?? 0) >= 2 * u.base).length >= c;
    } },
    { value: "families", label: "avere in gioco carte di almeno N famiglie diverse", text: (c) => `avere in gioco carte di ${c} famigli${c === 1 ? "a" : "e"} divers${c === 1 ? "a" : "e"}`, done: (g, side, _u, c) => new Set(mine(g, side).map((u) => u.family).filter((f) => f !== null)).size >= c },
    { value: "same_family", label: "avere in gioco almeno N carte della stessa famiglia", text: (c) => `avere in gioco ${cards(c, " della stessa famiglia")}`, done: (g, side, _u, c) => most(mine(g, side).map((u) => u.family)) >= c },
    { value: "same_faction", label: "avere in gioco almeno N carte della stessa fazione", text: (c) => `avere in gioco ${cards(c, " della stessa fazione")}`, done: (g, side, _u, c) => most(mine(g, side).map((u) => u.faction)) >= c },
    { value: "same_cost", label: "avere in gioco almeno N carte con lo stesso Costo", text: (c) => `avere in gioco ${cards(c, " con lo stesso Costo")}`, done: (g, side, _u, c) => most(mine(g, side).map((u) => u.cost)) >= c },
    { value: "ongoing_cards", label: "avere in gioco almeno N carte «Sempre»", text: (c) => `avere in gioco ${cards(c, " «Sempre»")}`, done: (g, side, _u, c) => mine(g, side).filter((u) => momentOfCard(g, u.code) === "ongoing").length >= c },
    { value: "arrive_cards", label: "avere in gioco almeno N carte «All'arrivo»", text: (c) => `avere in gioco ${cards(c, " «All'arrivo»")}`, done: (g, side, _u, c) => mine(g, side).filter((u) => momentOfCard(g, u.code) === "arrive").length >= c },
    { value: "objectives", label: "avere completato almeno N altri obiettivi", text: (c) => `avere completato ${c} altr${c === 1 ? "o obiettivo" : "i obiettivi"}`, done: (g, side, _u, c) => g.s.sides[side].objectives.length >= c },
  ];
})();

/**
 * The rewards of «Obiettivo», once: `amount` is «Quanto». Anything else a card can do goes in its
 * other effects marked «Solo dopo l'obiettivo» (ZoneEffectSpec.after).
 */
/** This card, wherever it is: in play (`unit`) or in the hand (the entry of `card`). */
function changeThisCard(g: ZoneGame, side: Side, unit: ZoneUnit | null, card: ZoneCard, presence: number, cost: number): void {
  if (unit) {
    if (presence) changePresence(g, unit, presence, unit);
    if (cost) unit.cost = Math.max(0, unit.cost + cost);
    return;
  }
  const entry = g.s.sides[side].hand.find((h) => h.card === card);
  if (!entry) return;
  entry.bonus += presence;
  entry.costDelta += cost;
}

const OBJECTIVE_REWARDS: { value: string; label: string; text: (a: number) => string; give: (g: ZoneGame, side: Side, unit: ZoneUnit | null, a: number, card: ZoneCard) => void }[] = [
  { value: "charge", label: "Carica in più per sempre", text: (a) => `da ora hai +${a} Carica in ogni turno`, give: (g, side, _u, a) => addLastingCharge(g, side, a) },
  { value: "charge_next", label: "Carica in più nel prossimo turno", text: (a) => `+${a} Carica nel prossimo turno`, give: (g, side, _u, a) => void g.s.marks.push({ kind: "charge", side, turn: g.s.turn + 1, delta: a }) },
  { value: "draw", label: "pescare carte", text: (a) => `pesca ${a === 1 ? "una carta" : `${a} carte`}`, give: (g, side, _u, a) => {
    for (let i = 0; i < a; i++) drawCard(g, side);
  } },
  { value: "presence", label: "Presenza a tutte le tue carte in gioco", text: (a) => `+${a} Presenza a tutte le tue carte in gioco`, give: (g, side, _u, a) => {
    for (const u of unitsOf(g, side)) changePresence(g, u, a, null);
  } },
  { value: "self", label: "questa carta: +N Presenza (in gioco o in mano)", text: (a) => `questa carta prende +${a} Presenza, anche se è in mano`, give: (g, side, u, a, card) => changeThisCard(g, side, u, card, a, 0) },
  { value: "self_weaker", label: "questa carta: −N Presenza (in gioco o in mano)", text: (a) => `questa carta perde ${a} Presenza, anche se è in mano`, give: (g, side, u, a, card) => changeThisCard(g, side, u, card, -a, 0) },
  { value: "self_cheaper", label: "questa carta: Costo −N (in gioco o in mano)", text: (a) => `questa carta costa ${a} in meno, anche se è in mano`, give: (g, side, u, a, card) => changeThisCard(g, side, u, card, 0, -a) },
  { value: "self_pricier", label: "questa carta: Costo +N (in gioco o in mano)", text: (a) => `questa carta costa ${a} in più, anche se è in mano`, give: (g, side, u, a, card) => changeThisCard(g, side, u, card, 0, a) },
  { value: "self_both", label: "questa carta: +N Presenza e Costo +N (in gioco o in mano)", text: (a) => `questa carta prende +${a} Presenza e costa ${a} in più, anche se è in mano`, give: (g, side, u, a, card) => changeThisCard(g, side, u, card, a, a) },
  { value: "weaken_foes", label: "Presenza in meno a tutte le carte avversarie", text: (a) => `tutte le carte avversarie perdono ${a} Presenza`, give: (g, side, u, a) => {
    for (const x of unitsOf(g, otherSide(side))) changePresence(g, x, -a, u);
  } },
  { value: "hand_presence", label: "Presenza alle carte in mano", text: (a) => `+${a} Presenza alle carte che hai in mano`, give: (g, side, _u, a) => {
    for (const h of g.s.sides[side].hand) h.bonus += a;
  } },
  { value: "hand_cheaper", label: "Costo in meno alle carte in mano", text: (a) => `le carte che hai in mano costano ${a} in meno`, give: (g, side, _u, a) => {
    for (const h of g.s.sides[side].hand) h.costDelta -= a;
  } },
  { value: "tokens", label: "una pedina in ogni quartiere dove c'è posto", text: (a) => `una pedina con ${a} Presenza in ogni quartiere dove hai posto`, give: (g, side, _u, a) => {
    g.s.districts.forEach((d, z) => {
      if (!d.destroyed) addToken(g, side, z, "Rinforzo", a);
    });
  } },
  { value: "none", label: "nessuna: solo gli effetti «Solo dopo l'obiettivo» e «se hai completato l'obiettivo»", text: () => "", give: () => {} },
];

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
    params: [choice("target", "A chi", ALLY_TARGETS), AMOUNT(), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `${presenceText(n(p, "amount"), s(p, "target"), ALLY_TARGETS).slice(0, -1)}${when(p)}.`,
    build: (p) => ({
      arrive: (g, self) => {
        if (!holds(g, self, s(p, "cond"))) return;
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
    params: [choice("target", "Quale", FOE_ONE, "foe_strongest_here"), num("costUp", "Le costa in più", 0, 5, 0)],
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
    params: [num("count", "Quante", 1, 5, 1)],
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
      num("count", "Quante", 1, 5, 1),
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
    params: [choice("who", "A chi", [{ value: "you", label: "a te" }, { value: "foe", label: "all'avversario" }]), num("amount", "Quanta (anche negativa)", -5, 5, 1)],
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
    params: [num("amount", "Quanta", 1, 4, 1)],
    text: (p) => `Da ora hai +${n(p, "amount")} Carica in ogni turno.`,
    build: (p) => ({ arrive: (g, self) => addLastingCharge(g, self.side, n(p, "amount")) }),
  },
  {
    code: "arrive_discount",
    moment: "arrive",
    label: "Sconto sul prossimo turno",
    params: [num("amount", "Quanto", 1, 5, 1)],
    text: (p) => `Il prossimo turno le tue carte costano ${n(p, "amount")} in meno.`,
    build: (p) => ({ arrive: (g, self) => addMark(g, { kind: "cost", side: self.side, turn: g.s.turn + 1, delta: -n(p, "amount") }) }),
  },
  {
    code: "arrive_tokens",
    moment: "arrive",
    label: "Mette pedine",
    params: [
      num("count", "Quante", 1, 5, 1),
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
      num("count", "Quante", 1, 4, 1),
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
    code: "arrive_discard_pick",
    moment: "arrive",
    label: "Fa scartare una carta precisa",
    params: [
      choice("who", "Chi scarta", [{ value: "foe", label: "l'avversario" }, { value: "you", label: "tu" }]),
      choice("which", "Quale carta", HAND_PICKS, "strongest"),
      num("maxCost", "Solo fra le carte di Costo fino a (9 = tutte)", 1, 9, 9),
      choice("cond", "Quando", CONDITIONS),
    ],
    text: (p) => {
      const which = labelOf(HAND_PICKS, s(p, "which"));
      const among = n(p, "maxCost") < 9 ? ` fra quelle di Costo fino a ${n(p, "maxCost")}` : "";
      const verb = s(p, "who") === "foe" ? "L'avversario scarta dalla sua mano" : "Scarta dalla tua mano";
      return `${verb} ${which}${among}${when(p)}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        if (!holds(g, self, s(p, "cond"))) return;
        const side = s(p, "who") === "foe" ? otherSide(self.side) : self.side;
        const pick = pickHandCard(g, side, s(p, "which"), n(p, "maxCost"));
        if (pick) discardFromHand(g, side, pick.hid, self.side);
      },
    }),
  },
  {
    code: "arrive_eliminate_group",
    moment: "arrive",
    label: "Elimina un gruppo di carte",
    params: [
      choice("who", "Quali", [
        { value: "foes_here", label: "le carte avversarie qui" },
        { value: "allies_here", label: "le altre tue carte qui" },
        { value: "all_here", label: "tutte le altre carte qui" },
      ]),
      num("max", "Solo quelle con Presenza fino a (0 = tutte)", 0, 20, 2),
      num("gain", "Presenza in più per ogni carta eliminata", 0, 5, 0),
    ],
    text: (p) => {
      const who = { foes_here: "le carte avversarie qui", allies_here: "le altre tue carte qui", all_here: "tutte le altre carte qui" }[s(p, "who")] ?? "";
      const gain = n(p, "gain") > 0 ? `: +${n(p, "gain")} Presenza per ognuna` : "";
      return `Elimina ${who}${upTo(n(p, "max"))}${gain}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const who = s(p, "who");
        const fits = fitsMax(g, n(p, "max"));
        const hit = unitsIn(g, self.zone).filter((u) => u !== self && (who === "all_here" || (who === "foes_here") === (u.side !== self.side)) && fits(u));
        let done = 0;
        for (const u of hit) if (eliminate(g, u, self.side)) done += 1;
        if (done > 0 && n(p, "gain") > 0) changePresence(g, self, n(p, "gain") * done, self);
      },
    }),
  },
  {
    code: "arrive_to_deck",
    moment: "arrive",
    label: "Mette carte in un mazzo",
    params: [
      choice("whose", "In quale mazzo", [{ value: "foe", label: "dell'avversario" }, { value: "you", label: "tuo" }]),
      choice("what", "Che carta", DECK_CARDS, "dud"),
      num("count", "Quante", 1, 5, 1),
      choice("where", "Dove", [{ value: "random", label: "in un punto a caso" }, { value: "top", label: "in cima" }]),
    ],
    text: (p) => `${capitalized(deckText(p))}.`,
    build: (p) => ({
      arrive: (g, self) => addCardsToDeck(g, s(p, "whose") === "you" ? self.side : otherSide(self.side), cardOfUnit(self), s(p, "what"), n(p, "count"), s(p, "where") === "top" ? "top" : "random"),
    }),
  },
  {
    code: "arrive_deck_burn",
    moment: "arrive",
    label: "Scarta o esilia dalla cima del tuo mazzo",
    params: [
      choice("action", "Cosa fa", [{ value: "discard", label: "scarta" }, { value: "exile", label: "esilia (fuori dalla partita)" }]),
      num("count", "Quante carte", 1, 5, 1),
      choice("gain", "Poi questa carta prende", [
        { value: "cost", label: "Presenza pari al loro Costo" },
        { value: "presence", label: "Presenza pari alla loro Presenza" },
        { value: "none", label: "niente" },
      ]),
    ],
    text: (p) => {
      const c = n(p, "count");
      const cards = c === 1 ? "la prima carta" : `le prime ${c} carte`;
      const verb = s(p, "action") === "exile" ? "Esilia" : "Scarta";
      const their = c === 1 ? "suo" : "loro";
      const gain = { cost: `: prende Presenza pari al ${their} Costo`, presence: `: prende Presenza pari alla ${c === 1 ? "sua" : "loro"} Presenza`, none: "" }[s(p, "gain")] ?? "";
      return `${verb} ${cards} del tuo mazzo${gain}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        let gain = 0;
        for (let i = 0; i < n(p, "count"); i++) {
          const top = g.s.sides[self.side].deck[0];
          if (!top) break;
          const done = s(p, "action") === "exile" ? exileCard(g, self.side, top) : discardFromDeck(g, self.side, 1, self.side) > 0;
          if (done) gain += s(p, "gain") === "cost" ? top.cost : s(p, "gain") === "presence" ? top.presence : 0;
        }
        if (gain > 0) changePresence(g, self, gain, self);
      },
    }),
  },
  {
    code: "arrive_recycle",
    moment: "arrive",
    label: "Rimette nel mazzo gli scarti e le eliminate",
    params: [
      choice("what", "Che carte", [{ value: "discarded", label: "le carte scartate" }, { value: "both", label: "le carte scartate e quelle eliminate" }]),
      choice("whose", "Di chi", [{ value: "you", label: "tue" }, { value: "both", label: "di entrambi" }]),
    ],
    text: (p) => {
      const both = s(p, "what") === "both";
      return s(p, "whose") === "you"
        ? `Rimescola nel tuo mazzo le tue carte scartate${both ? " e le tue carte eliminate" : ""}.`
        : `Ogni giocatore rimescola nel suo mazzo le sue carte scartate${both ? " e le sue carte eliminate" : ""}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const sides: Side[] = s(p, "whose") === "you" ? [self.side] : symmetricSides(g);
        for (const side of sides) {
          const st = g.s.sides[side];
          const cards = [...st.discarded];
          st.discarded = [];
          if (s(p, "what") === "both") {
            for (const u of st.eliminated) {
              const card = cardOfUnit(u);
              if (card) cards.push(card);
            }
            st.eliminated = [];
          }
          for (const card of cards) addToDeck(g, side, card, "random");
          if (cards.length > 0) shuffleZoneDeck(g, side);
        }
      },
    }),
  },
  {
    code: "arrive_copy_to_hand",
    moment: "arrive",
    label: "Aggiunge una copia in mano",
    params: [
      choice("what", "Copia di", [
        { value: "self", label: "questa carta" },
        { value: "last_played", label: "l'ultima carta che hai giocato prima di questa" },
        { value: "last_discarded", label: "l'ultima carta che hai scartato" },
        { value: "foe_hand_priciest", label: "la carta di Costo più alto nella mano dell'avversario" },
        { value: "foe_here", label: "una carta avversaria a caso qui" },
      ]),
      num("costDelta", "Costo della copia: in più (o in meno, negativo)", -5, 5, 0),
    ],
    text: (p) => {
      const what =
        {
          self: "una copia di questa carta",
          last_played: "una copia dell'ultima carta che hai giocato prima di questa",
          last_discarded: "una copia dell'ultima carta che hai scartato",
          foe_hand_priciest: "una copia della carta di Costo più alto nella mano dell'avversario",
          foe_here: "una copia di una carta avversaria a caso qui",
        }[s(p, "what")] ?? "";
      const d = n(p, "costDelta");
      const cost = d < 0 ? `, che costa ${-d} in meno` : d > 0 ? `, che costa ${d} in più` : "";
      return `Aggiungi alla tua mano ${what}${cost}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const st = g.s.sides[self.side];
        const what = s(p, "what");
        let card: ZoneCard | null = null;
        if (what === "self") card = cardOfUnit(self);
        else if (what === "last_played") {
          const before = [...unitsOf(g, self.side), ...st.eliminated].filter((u) => u !== self && u.code !== null && u.order < self.order);
          const last = before.sort((x, y) => y.order - x.order)[0];
          card = last ? cardOfUnit(last) : null;
        } else if (what === "last_discarded") card = st.discarded[st.discarded.length - 1] ?? null;
        else if (what === "foe_hand_priciest") card = pickHandCard(g, otherSide(self.side), "priciest", 9)?.card ?? null;
        else {
          const foe = atRandom(g, foes(g, self, true).filter((u) => u.code !== null));
          card = foe ? cardOfUnit(foe) : null;
        }
        if (card) addToHand(g, self.side, copyOf(card), n(p, "costDelta"));
      },
    }),
  },
  {
    code: "arrive_return_ally",
    moment: "arrive",
    label: "Riporta in mano una tua carta",
    params: [choice("target", "Quale", ALLY_TARGETS, "ally_chosen_here"), num("discount", "Quando la rigiochi costa in meno", 0, 6, 1)],
    text: (p) => {
      const d = n(p, "discount");
      const self = s(p, "target") === "self";
      const many = s(p, "target") === "allies_here" || s(p, "target") === "allies_all";
      const cost = d > 0 ? `: ${many ? "costano" : "costa"} ${d} in meno quando ${many ? "le" : "la"} rigiochi` : "";
      return self ? `Torna nella tua mano${cost}.` : `Riporta nella tua mano ${labelOf(ALLY_TARGETS, s(p, "target"))}${cost}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of targets(g, self, s(p, "target"), (copy, t) => void returnToHand(copy, t, -n(p, "discount")))) returnToHand(g, u, -n(p, "discount"));
      },
    }),
  },
  {
    code: "arrive_hand_cycle",
    moment: "arrive",
    label: "Rimette carte della mano nel mazzo e pesca",
    params: [
      choice("count", "Quante carte della mano", [
        { value: "1", label: "1 a caso" },
        { value: "2", label: "2 a caso" },
        { value: "3", label: "3 a caso" },
        { value: "all", label: "tutta la mano" },
      ], "2"),
      num("draw", "Poi pesca", 0, 5, 2),
    ],
    text: (p) => {
      const c = s(p, "count");
      const what = c === "all" ? "tutta la tua mano" : c === "1" ? "una carta a caso della tua mano" : `${c} carte a caso della tua mano`;
      const d = n(p, "draw");
      return `Rimescola nel tuo mazzo ${what}${d > 0 ? `, poi pesca ${d === 1 ? "una carta" : `${d} carte`}` : ""}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const st = g.s.sides[self.side];
        const c = s(p, "count");
        const back: ZoneHandCard[] = [];
        const left = [...st.hand];
        while (left.length > 0 && (c === "all" || back.length < Number(c))) {
          const pick = atRandom(g, left)!;
          back.push(pick);
          left.splice(left.indexOf(pick), 1);
        }
        st.hand = left;
        for (const h of back) addToDeck(g, self.side, h.card, "random");
        if (back.length > 0) shuffleZoneDeck(g, self.side);
        for (let i = 0; i < n(p, "draw"); i++) drawCard(g, self.side);
      },
    }),
  },
  {
    code: "arrive_double",
    moment: "arrive",
    label: "Raddoppia (o dimezza) la Presenza",
    params: [
      choice("target", "A chi", DOUBLE_TARGETS, "self"),
      choice("mode", "Come", [{ value: "double", label: "raddoppia" }, { value: "halve", label: "dimezza" }]),
    ],
    text: (p) => `${s(p, "mode") === "double" ? "Raddoppia" : "Dimezza"} la Presenza di ${labelOf(DOUBLE_TARGETS, s(p, "target"))}.`,
    build: (p) => ({
      arrive: (g, self) => {
        const double = s(p, "mode") === "double" && !doublingHalves(g);
        const change = (copy: ZoneGame, u: ZoneUnit) => {
          const now = Math.max(0, presenceOf(copy, u));
          return double ? now : -Math.floor(now / 2);
        };
        const target = s(p, "target");
        const both = symmetricSides(g);
        const hit = target === "everyone" ? g.s.units.filter((u) => both.includes(u.side)) : targets(g, self, target, (copy, t) => void changePresence(copy, t, change(copy, t), self));
        // Every change from the Presenza before any of them.
        const deltas = hit.map((u) => [u, change(g, u)] as const);
        for (const [u, d] of deltas) changePresence(g, u, d, self);
      },
    }),
  },
  {
    code: "arrive_hand_cost",
    moment: "arrive",
    label: "Cambia il Costo di carte in mano",
    params: [
      choice("whose", "Di chi", [{ value: "you", label: "la tua mano" }, { value: "foe", label: "la mano dell'avversario" }]),
      choice("which", "Quali", [
        { value: "all", label: "tutte" },
        { value: "random", label: "una a caso" },
        { value: "priciest", label: "quella di Costo più alto" },
        { value: "strongest", label: "quella con più Presenza" },
      ]),
      choice("mode", "Come", [
        { value: "less", label: "costano meno" },
        { value: "more", label: "costano di più" },
        { value: "random", label: "prendono un Costo a caso da 1 a 6" },
      ]),
      num("amount", "Quanto", 1, 5, 1),
    ],
    text: (p) => {
      const all = s(p, "which") === "all";
      if (s(p, "mode") === "random") {
        const where = s(p, "whose") === "you" ? "della tua mano" : "della mano dell'avversario";
        const who = all ? `Le carte ${where}` : `${capitalized({ random: "una carta a caso", priciest: "la carta di Costo più alto", strongest: "la carta con più Presenza" }[s(p, "which")] ?? "")} ${where}`;
        return `${who} ${all ? "prendono" : "prende"} un Costo a caso da 1 a 6 per il resto della partita.`;
      }
      const where = s(p, "whose") === "you" ? "della tua mano" : "della mano dell'avversario";
      const who = all ? `Le carte ${where}` : `${capitalized({ random: "una carta a caso", priciest: "la carta di Costo più alto", strongest: "la carta con più Presenza" }[s(p, "which")] ?? "")} ${where}`;
      return `${who} ${all ? "costano" : "costa"} ${n(p, "amount")} ${s(p, "mode") === "less" ? "in meno" : "in più"} per il resto della partita.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const side = s(p, "whose") === "you" ? self.side : otherSide(self.side);
        const delta = s(p, "mode") === "less" ? -n(p, "amount") : n(p, "amount");
        const which = s(p, "which");
        const hit = which === "all" ? g.s.sides[side].hand : [pickHandCard(g, side, which, 9)].filter((h): h is ZoneHandCard => !!h);
        for (const h of hit) h.costDelta = s(p, "mode") === "random" ? 1 + Math.floor(g.rng() * 6) - h.card.cost : h.costDelta + delta;
      },
    }),
  },
  {
    code: "arrive_scatter",
    moment: "arrive",
    label: "Sposta via un gruppo di carte",
    params: [
      choice("who", "Quali", [
        { value: "all_here", label: "tutte le altre carte qui" },
        { value: "foes_here", label: "le carte avversarie qui" },
        { value: "allies_here", label: "le altre tue carte qui" },
      ]),
      choice("cond", "Quando", CONDITIONS),
    ],
    text: (p) => {
      const who = { all_here: "tutte le altre carte di questo quartiere", foes_here: "le carte avversarie di questo quartiere", allies_here: "le altre tue carte di questo quartiere" }[s(p, "who")] ?? "";
      return `Sposta ${who} in quartieri a caso, dove c'è posto${when(p)}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        if (!holds(g, self, s(p, "cond"))) return;
        const who = s(p, "who");
        const hit = unitsIn(g, self.zone).filter((u) => u !== self && (who === "all_here" || (who === "foes_here") === (u.side !== self.side)));
        for (const u of hit) {
          const z = randomOtherZone(g, u, self.side);
          if (z !== null) moveUnit(g, u, z, self.side);
        }
      },
    }),
  },
  {
    code: "arrive_hand_position",
    moment: "arrive",
    label: "Agisce su una carta della mano per posizione",
    params: [
      choice("whose", "Quale mano", [{ value: "you", label: "la tua" }, { value: "foe", label: "dell'avversario" }, { value: "both", label: "di entrambi" }]),
      choice("which", "Quale carta", [
        { value: "left", label: "la più a sinistra" },
        { value: "right", label: "la più a destra" },
        { value: "ends", label: "la più a sinistra e la più a destra" },
        { value: "by_zone", label: "a sinistra, al centro o a destra come il quartiere di questa carta" },
      ]),
      choice("action", "Cosa le succede", [
        { value: "discard", label: "viene scartata" },
        { value: "deck_top", label: "va in cima al mazzo" },
        { value: "cost_zero", label: "costa 0" },
        { value: "swap_top", label: "si scambia con la prima carta del mazzo" },
      ]),
      num("draw", "Poi chi l'ha persa pesca", 0, 4, 0),
    ],
    text: (p) => {
      const many = s(p, "which") === "ends";
      const card = { left: "la carta più a sinistra", right: "la carta più a destra", ends: "la carta più a sinistra e quella più a destra", by_zone: "la carta a sinistra, al centro o a destra (come il quartiere di questa carta)" }[s(p, "which")] ?? "";
      const hand = { you: "della tua mano", foe: "della mano dell'avversario", both: "di ogni mano" }[s(p, "whose")] ?? "";
      const action = s(p, "action");
      const sentence =
        action === "discard" ? `Scarta ${card} ${hand}`
        : action === "deck_top" ? `Metti in cima al suo mazzo ${card} ${hand}`
        : action === "cost_zero" ? `${capitalized(card)} ${hand} ${many ? "costano" : "costa"} 0 per il resto della partita`
        : `Scambia ${card} ${hand} con la prima carta del suo mazzo`;
      const d = n(p, "draw");
      const who = { you: "pesca", foe: "l'avversario pesca", both: "ogni giocatore pesca" }[s(p, "whose")] ?? "";
      return `${sentence}${d > 0 ? `, poi ${who} ${d === 1 ? "una carta" : `${d} carte`}` : ""}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const sides: Side[] = s(p, "whose") === "you" ? [self.side] : s(p, "whose") === "foe" ? [otherSide(self.side)] : [self.side, otherSide(self.side)];
        for (const side of sides) {
          const st = g.s.sides[side];
          for (const entry of handByPosition(g, st.hand, s(p, "which"), self.zone)) {
            const action = s(p, "action");
            if (action === "discard") discardFromHand(g, side, entry.hid, self.side);
            else if (action === "cost_zero") entry.costDelta = -entry.card.cost;
            else if (action === "deck_top") {
              st.hand = st.hand.filter((h) => h !== entry);
              addToDeck(g, side, entry.card, "top");
            } else {
              const top = st.deck.shift();
              if (!top) continue;
              const at = st.hand.indexOf(entry);
              st.hand[at] = { hid: g.s.nextUid++, card: top, costDelta: 0, bonus: 0 };
              addToDeck(g, side, entry.card, "top");
            }
          }
          for (let i = 0; i < n(p, "draw"); i++) drawCard(g, side);
        }
      },
    }),
  },
  {
    code: "arrive_transform",
    moment: "arrive",
    label: "Trasforma carte",
    params: [
      choice("who", "Quali", [
        { value: "allies_cost", label: "le altre tue carte in gioco di Costo N" },
        { value: "foes_played_here", label: "le carte avversarie giocate qui in questo turno" },
        { value: "stronger", label: "le carte in gioco con più Presenza di questa" },
        { value: "foe_strongest_here", label: "la carta avversaria più forte qui" },
        { value: "foe_chosen_here", label: "una carta avversaria qui, a tua scelta" },
      ]),
      choice("into", "In che cosa", [
        { value: "dud", label: "un personaggio a caso con 0 Presenza" },
        { value: "same_cost", label: "un personaggio a caso dello stesso Costo" },
        { value: "cost_n", label: "un personaggio a caso di Costo N" },
        { value: "copy_self", label: "una copia di questa carta" },
      ]),
      num("cost", "N (il Costo)", 0, 9, 2),
    ],
    text: (p) => {
      const c = n(p, "cost");
      const who = s(p, "who");
      const single = who === "foe_strongest_here" || who === "foe_chosen_here";
      const whoText =
        {
          allies_cost: `Le altre tue carte in gioco di Costo ${c}`,
          foes_played_here: "Le carte avversarie giocate qui in questo turno",
          stronger: "Le carte in gioco con più Presenza di questa",
          foe_strongest_here: "La carta avversaria più forte qui",
          foe_chosen_here: "Una carta avversaria qui, a tua scelta,",
        }[who] ?? "";
      const into = single
        ? { dud: "un personaggio a caso con 0 Presenza", same_cost: "un personaggio a caso dello stesso Costo", cost_n: `un personaggio a caso di Costo ${c}`, copy_self: "una copia di questa carta" }[s(p, "into")]
        : { dud: "personaggi a caso con 0 Presenza", same_cost: "personaggi a caso dello stesso Costo", cost_n: `personaggi a caso di Costo ${c}`, copy_self: "copie di questa carta" }[s(p, "into")];
      return `${whoText} ${single ? "diventa" : "diventano"} ${into ?? ""}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const into = (u: ZoneUnit): ZoneCard | null => {
          const what = s(p, "into");
          if (what === "copy_self") {
            const own = cardOfUnit(self);
            return own ? copyOf(own) : null;
          }
          if (what === "dud") return dudCard(g);
          const cost = what === "same_cost" ? u.cost : n(p, "cost");
          return randomPoolCard(g, (c) => c.cost === cost);
        };
        const change = (copy: ZoneGame, u: ZoneUnit) => {
          const card = into(u);
          if (card) transform(copy, u, card, false);
        };
        const who = s(p, "who");
        let hit: ZoneUnit[];
        if (who === "allies_cost") hit = allies(g, self, false).filter((u) => u.code !== null && u.cost === n(p, "cost"));
        else if (who === "foes_played_here") hit = foes(g, self, true).filter((u) => u.code !== null && u.turn === g.s.turn);
        else if (who === "stronger") {
          const mine = presenceOf(g, self);
          hit = g.s.units.filter((u) => u !== self && u.code !== null && presenceOf(g, u) > mine);
        } else hit = targets(g, self, who, change, (u) => u.code !== null);
        for (const u of hit) change(g, u);
      },
    }),
  },
  {
    code: "arrive_summon",
    moment: "arrive",
    label: "Mette in gioco carte prese da mani, mazzi o scarti",
    params: [
      choice("from", "Quale carta", [
        { value: "foe_hand_cheapest", label: "la carta di Costo più basso della mano dell'avversario" },
        { value: "foe_deck_top", label: "la prima carta del mazzo dell'avversario" },
        { value: "foe_discard", label: "l'ultima carta scartata dall'avversario" },
        { value: "foe_lost", label: "l'ultima carta eliminata o scartata dell'avversario" },
        { value: "own_deck_top", label: "la prima carta del tuo mazzo" },
      ]),
      choice("side", "Da che parte", [{ value: "you", label: "dalla tua" }, { value: "foe", label: "dell'avversario" }]),
      choice("where", "Dove", [{ value: "here", label: "in questo quartiere" }, { value: "random", label: "in un quartiere a caso" }]),
      num("count", "Quante", 1, 4, 1),
    ],
    text: (p) => {
      const c = n(p, "count");
      const what =
        c === 1
          ? { foe_hand_cheapest: "la carta di Costo più basso della mano dell'avversario", foe_deck_top: "la prima carta del mazzo dell'avversario", foe_discard: "l'ultima carta scartata dall'avversario", foe_lost: "l'ultima carta eliminata o scartata dell'avversario", own_deck_top: "la prima carta del tuo mazzo" }[s(p, "from")]
          : { foe_hand_cheapest: `le ${c} carte di Costo più basso della mano dell'avversario`, foe_deck_top: `le prime ${c} carte del mazzo dell'avversario`, foe_discard: `le ultime ${c} carte scartate dall'avversario`, foe_lost: `le ultime ${c} carte eliminate o scartate dell'avversario`, own_deck_top: `le prime ${c} carte del tuo mazzo` }[s(p, "from")];
      const side = s(p, "side") === "you" ? "dalla tua parte" : "dalla parte dell'avversario";
      const where = s(p, "where") === "here" ? "in questo quartiere" : c === 1 ? "in un quartiere a caso" : "in quartieri a caso";
      return `Metti in gioco ${what ?? ""} ${side}, ${where}, dove c'è posto (senza ${c === 1 ? "il suo" : "il loro"} effetto All'arrivo).`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const side = s(p, "side") === "you" ? self.side : otherSide(self.side);
        const foe = g.s.sides[otherSide(self.side)];
        for (let i = 0; i < n(p, "count"); i++) {
          const zone = s(p, "where") === "here" ? (freeSlots(g, self.zone, side) > 0 ? self.zone : null) : atRandom(g, g.s.districts.map((_, z) => z).filter((z) => freeSlots(g, z, side) > 0));
          if (zone === null) return;
          let card: ZoneCard | null = null;
          const from = s(p, "from");
          if (from === "foe_hand_cheapest") {
            const h = pickHandCard(g, otherSide(self.side), "cheapest", 9);
            if (h) {
              foe.hand = foe.hand.filter((x) => x !== h);
              card = h.card;
            }
          } else if (from === "foe_deck_top") card = foe.deck.shift() ?? null;
          else if (from === "own_deck_top") card = g.s.sides[self.side].deck.shift() ?? null;
          else {
            const unit = from === "foe_lost" ? foe.eliminated[foe.eliminated.length - 1] : undefined;
            if (unit && cardOfUnit(unit)) {
              foe.eliminated = foe.eliminated.filter((u) => u !== unit);
              card = cardOfUnit(unit);
            } else card = foe.discarded.pop() ?? null;
          }
          if (!card) return;
          putIntoPlay(g, side, zone, card);
        }
      },
    }),
  },
  {
    code: "arrive_boost_changed",
    moment: "arrive",
    label: "Rinforza le carte già cambiate",
    params: [
      choice("which", "Quali", [
        { value: "gained", label: "le altre tue carte che hanno guadagnato Presenza" },
        { value: "lost", label: "le altre tue carte che hanno perso Presenza" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) => `+${n(p, "amount")} Presenza alle altre tue carte in gioco che hanno ${s(p, "which") === "gained" ? "guadagnato" : "perso"} Presenza in modo permanente.`,
    build: (p) => ({
      arrive: (g, self) => {
        const gained = s(p, "which") === "gained";
        for (const u of allies(g, self, false).filter((x) => (gained ? x.bonus > 0 : x.bonus < 0))) changePresence(g, u, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "arrive_next_card",
    moment: "arrive",
    label: "Cambia la prossima carta (o il prossimo turno)",
    params: [
      choice("whose", "Di chi", [{ value: "you", label: "tue" }, { value: "foe", label: "dell'avversario" }]),
      choice("when", "Quali", [{ value: "next", label: "la prossima carta giocata" }, { value: "next_turn", label: "tutte le carte giocate nel prossimo turno" }]),
      choice("where", "Dove", [{ value: "here", label: "in questo quartiere" }, { value: "all", label: "ovunque" }]),
      choice("what", "Cosa le succede", [
        { value: "boost", label: "+N (o −N) Presenza" },
        { value: "zero", label: "la sua Presenza scritta diventa 0" },
        { value: "eliminate", label: "viene eliminata dopo il suo arrivo" },
        { value: "bounce", label: "torna in mano dopo il suo arrivo e lascia una pedina da 0" },
        { value: "free", label: "si può giocare ignorando i limiti di giocata" },
        { value: "numbers", label: "ogni numero del suo effetto aumenta di 1 (effetti dell'EDITOR)" },
      ]),
      num("amount", "N (per +N o −N)", -5, 5, 3),
    ],
    text: (p) => {
      const many = s(p, "when") === "next_turn";
      const you = s(p, "whose") === "you";
      const here = s(p, "where") === "here" ? " in questo quartiere" : "";
      const who = many ? `Le carte che ${you ? "giochi" : "l'avversario gioca"}${here} nel prossimo turno` : `La prossima carta che ${you ? "giochi" : "l'avversario gioca"}${here}`;
      const a = n(p, "amount");
      const what = many
        ? { boost: `prendono ${signed(a)} Presenza`, zero: "hanno Presenza scritta 0", eliminate: "vengono eliminate dopo il loro arrivo", bounce: "tornano in mano dopo il loro arrivo e lasciano ciascuna una pedina con 0 Presenza", free: "possono andare anche dove i limiti di giocata non lo permetterebbero", numbers: "hanno ogni numero del loro effetto aumentato di 1" }[s(p, "what")]
        : { boost: `prende ${signed(a)} Presenza`, zero: "ha Presenza scritta 0", eliminate: "viene eliminata dopo il suo arrivo", bounce: "torna in mano dopo il suo arrivo e lascia al suo posto una pedina con 0 Presenza", free: "può andare anche dove i limiti di giocata non lo permetterebbero", numbers: "ha ogni numero del suo effetto aumentato di 1" }[s(p, "what")];
      return `${who} ${what ?? ""}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const many = s(p, "when") === "next_turn";
        addMark(g, {
          kind: "next_card",
          side: s(p, "whose") === "you" ? self.side : otherSide(self.side),
          zone: s(p, "where") === "here" ? self.zone : null,
          turn: many ? g.s.turn + 1 : null,
          count: many ? null : 1,
          what: s(p, "what") as "boost" | "zero" | "eliminate" | "bounce" | "free" | "numbers",
          delta: n(p, "amount"),
          source: self.uid,
        });
      },
    }),
  },
  {
    code: "arrive_side_change",
    moment: "arrive",
    label: "Cambia di lato carte (anche sé stessa)",
    params: [
      choice("mode", "Cosa fa", [
        { value: "give_cost", label: "le tue carte di Costo N passano all'avversario" },
        { value: "self_purge", label: "passa all'avversario ed elimina qui le carte più deboli di lei" },
        { value: "weaken_take", label: "l'ultima carta giocata dall'avversario perde N; se arriva a 0 passa a te" },
        { value: "self", label: "passa dalla parte dell'avversario" },
      ]),
      num("cost", "N (il Costo)", 0, 9, 1),
      AMOUNT(4, 8),
    ],
    text: (p) => {
      const mode = s(p, "mode");
      if (mode === "give_cost") return `Tutte le tue carte in gioco di Costo ${n(p, "cost")} passano dalla parte dell'avversario, dove c'è posto.`;
      if (mode === "self") return "Passa dalla parte dell'avversario, se lì c'è posto.";
      if (mode === "self_purge") return "Passa dalla parte dell'avversario, se c'è posto, ed elimina le carte di questo quartiere con meno Presenza di lei.";
      return `L'ultima carta giocata dall'avversario perde ${n(p, "amount")} Presenza; se arriva a 0 o meno, passa dalla tua parte, se c'è posto.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const mode = s(p, "mode");
        if (mode === "self") changeSide(g, self, self.side);
        else if (mode === "give_cost") {
          for (const u of unitsOf(g, self.side).filter((x) => x.code !== null && x.cost === n(p, "cost"))) changeSide(g, u, self.side);
        } else if (mode === "self_purge") {
          changeSide(g, self, self.side);
          const mine = presenceOf(g, self);
          for (const u of unitsIn(g, self.zone).filter((x) => x !== self && presenceOf(g, x) < mine)) eliminate(g, u, self.side);
        } else {
          const last = unitsOf(g, otherSide(self.side))
            .filter((u) => u.code !== null)
            .sort((x, y) => y.order - x.order)[0];
          if (!last) return;
          changePresence(g, last, -n(p, "amount"), self);
          if (presenceOf(g, last) <= 0) changeSide(g, last, self.side);
        }
      },
    }),
  },
  {
    code: "arrive_by_presence",
    moment: "arrive",
    label: "Usa la sua Presenza come numero",
    params: [
      choice("mode", "Cosa fa", [
        { value: "weaken", label: "una carta avversaria perde tanta Presenza quanta ne ha questa" },
        { value: "level_here", label: "porta le altre tue carte qui alla sua Presenza" },
        { value: "level_family", label: "porta le altre tue carte della sua famiglia alla sua Presenza" },
      ]),
      choice("target", "Quale carta avversaria", FOE_ONE, "foe_random_here"),
    ],
    text: (p) => {
      const mode = s(p, "mode");
      if (mode === "weaken") return `${capitalized(labelOf(FOE_ONE, s(p, "target")))}${s(p, "target") === "foe_chosen_here" ? "," : ""} perde tanta Presenza quanta ne ha questa carta.`;
      return `Le altre tue carte ${mode === "level_here" ? "in questo quartiere" : "in gioco della sua famiglia"} con meno Presenza di questa salgono alla sua Presenza.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const mine = Math.max(0, presenceOf(g, self));
        const mode = s(p, "mode");
        if (mode === "weaken") {
          for (const u of targets(g, self, s(p, "target"), (copy, t) => void changePresence(copy, t, -mine, self))) changePresence(g, u, -mine, self);
          return;
        }
        const pool = mode === "level_here" ? allies(g, self, true) : allies(g, self, false).filter((u) => self.family !== null && hasFamily(u, self.family));
        const deltas = pool.map((u) => [u, mine - presenceOf(g, u)] as const).filter(([, d]) => d > 0);
        for (const [u, d] of deltas) changePresence(g, u, d, self);
      },
    }),
  },
  {
    code: "arrive_tokens_per",
    moment: "arrive",
    label: "Mette pedine per ogni pedina in gioco",
    params: [
      choice("whose", "Quali pedine contare", [{ value: "you", label: "le tue" }, { value: "all", label: "tutte" }]),
      choice("where", "Dove metterle", [{ value: "each", label: "una in ogni quartiere, per ciascuna" }, { value: "here", label: "una in questo quartiere, per ciascuna" }]),
      num("presence", "Presenza di ognuna", 1, 8, 2),
    ],
    text: (p) => {
      const whose = s(p, "whose") === "you" ? "tua pedina" : "pedina";
      const where = s(p, "where") === "each" ? "in ogni quartiere" : "in questo quartiere";
      return `Per ogni ${whose} in gioco, metti ${where} una pedina da ${n(p, "presence")} Presenza, dove c'è posto.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const count = g.s.units.filter((u) => u.code === null && (s(p, "whose") === "all" || u.side === self.side)).length;
        const zones = s(p, "where") === "each" ? g.s.districts.map((_, z) => z) : [self.zone];
        for (let i = 0; i < count; i++) for (const z of zones) addToken(g, self.side, z, "Pedina", n(p, "presence"));
      },
    }),
  },
  {
    code: "arrive_silence_moment",
    moment: "arrive",
    label: "Toglie l'effetto alle carte di un momento",
    params: [
      choice("who", "A chi", [{ value: "all_here", label: "le altre carte qui" }, { value: "foes_here", label: "le carte avversarie qui" }, { value: "foes_all", label: "tutte le carte avversarie" }]),
      choice("which", "Con quale effetto", [
        { value: "not_arrive_ongoing_activate", label: "tutte tranne All'arrivo, Sempre e Attiva" },
        { value: "ongoing", label: "solo Sempre" },
        { value: "react", label: "solo Quando…" },
        { value: "turns", label: "solo A fine turno e A inizio turno" },
        { value: "activate", label: "solo Attiva" },
      ]),
    ],
    text: (p) => {
      const who = { all_here: "Le altre carte di questo quartiere", foes_here: "Le carte avversarie di questo quartiere", foes_all: "Tutte le carte avversarie" }[s(p, "who")] ?? "";
      const which =
        {
          not_arrive_ongoing_activate: "con un effetto che non sia «All'arrivo», «Sempre» o «Attiva»",
          ongoing: "con un effetto «Sempre»",
          react: "con un effetto «Quando…»",
          turns: "con un effetto «A fine turno» o «A inizio turno»",
          activate: "con un effetto «Attiva»",
        }[s(p, "which")] ?? "";
      return `${who} ${which} perdono il loro effetto.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const who = s(p, "who");
        const both = symmetricSides(g);
        const pool = who === "all_here" ? unitsIn(g, self.zone).filter((u) => u !== self && both.includes(u.side)) : foes(g, self, who === "foes_here");
        const which = s(p, "which");
        const fits = (m: string | null) =>
          m !== null &&
          (which === "not_arrive_ongoing_activate" ? !["arrive", "ongoing", "activate"].includes(m)
          : which === "turns" ? m === "end_turn" || m === "start_turn"
          : m === which);
        for (const u of pool.filter((x) => fits(momentOfCard(g, x.effect)))) silence(g, u);
      },
    }),
  },
  {
    code: "arrive_trigger_activations",
    moment: "arrive",
    label: "Fa scattare gli effetti «Attiva» delle tue carte",
    params: [choice("where", "Quali", [{ value: "here", label: "le altre tue carte qui" }, { value: "all", label: "tutte le altre tue carte" }])],
    text: (p) => `${s(p, "where") === "here" ? "Le altre tue carte in questo quartiere" : "Tutte le altre tue carte"} con un effetto «Attiva» lo fanno scattare subito, gratis e senza consumarlo.`,
    build: (p) => ({
      arrive: (g, self) => {
        for (const u of allies(g, self, s(p, "where") === "here").sort((x, y) => x.order - y.order)) triggerActivation(g, u);
      },
    }),
  },
  {
    code: "arrive_mark_hand",
    moment: "arrive",
    label: "Segna una carta nella mano dell'avversario",
    params: [
      choice("mark", "Che segno", [
        { value: "poison", label: "veleno: perde N Presenza a ogni fine turno" },
        { value: "doom", label: "se non la gioca entro il turno dopo, viene scartata" },
        { value: "brand", label: "quando la gioca, questa carta raddoppia la sua Presenza" },
      ]),
      choice("which", "Quale", HAND_PICKS),
      num("amount", "N (per il veleno)", 1, 5, 1),
    ],
    text: (p) => {
      const which = labelOf(HAND_PICKS, s(p, "which"));
      const mark = s(p, "mark");
      if (mark === "poison") return `Avvelena ${which} nella mano dell'avversario: perde ${n(p, "amount")} Presenza a ogni fine turno finché resta in mano.`;
      if (mark === "doom") return `Segna ${which} nella mano dell'avversario: se non la gioca entro il turno dopo, viene scartata.`;
      return `Segna ${which} nella mano dell'avversario: quando la gioca, questa carta raddoppia la sua Presenza.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const h = pickHandCard(g, otherSide(self.side), s(p, "which"), 9);
        if (!h) return;
        const kind = s(p, "mark") as "poison" | "doom" | "brand";
        h.marks = [...(h.marks ?? []), { kind, source: self.uid, amount: n(p, "amount"), turn: g.s.turn }];
      },
      react: (g, self, ev) => {
        if (s(p, "mark") !== "brand" || ev.type !== "arrived" || ev.unit.memo.brandedBy !== self.uid) return;
        const now = Math.max(0, presenceOf(g, self));
        changePresence(g, self, doublingHalves(g) ? -Math.floor(now / 2) : now, self);
      },
    }),
  },
  {
    code: "arrive_replace_hand",
    moment: "arrive",
    label: "Sostituisce le carte di una mano",
    params: [
      choice("whose", "Quale mano", [{ value: "foe", label: "dell'avversario" }, { value: "you", label: "la tua" }]),
      choice("what", "Con che cosa", DECK_CARDS, "dud"),
    ],
    text: (p) => `Ogni carta nella ${s(p, "whose") === "foe" ? "mano dell'avversario" : "tua mano"} diventa ${deckCards(s(p, "what"), 1)}.`,
    build: (p) => ({
      arrive: (g, self) => {
        const side = s(p, "whose") === "foe" ? otherSide(self.side) : self.side;
        const what = s(p, "what");
        const own = cardOfUnit(self);
        for (const h of g.s.sides[side].hand) {
          const card = what === "copy" ? (own ? copyOf(own) : null) : what === "dud" ? dudCard(g) : randomPoolCard(g);
          if (!card) continue;
          h.card = card;
          h.costDelta = 0;
          h.bonus = 0;
          h.marks = undefined;
        }
      },
    }),
  },
  {
    code: "arrive_deck_change",
    moment: "arrive",
    label: "Cambia le carte di un mazzo",
    params: [
      choice("whose", "Quale mazzo", [{ value: "you", label: "il tuo" }, { value: "foe", label: "dell'avversario" }, { value: "both", label: "entrambi" }]),
      choice("which", "Quali carte", [{ value: "all", label: "tutte" }, { value: "top", label: "la prima" }, { value: "bottom", label: "l'ultima" }]),
      choice("what", "Come", [
        { value: "cost_less", label: "Costo −N (fino a un minimo di 1)" },
        { value: "cost_more", label: "Costo +N (fino a un massimo di 6)" },
        { value: "cost_zero", label: "Costo 0" },
        { value: "presence_more", label: "+N Presenza" },
        { value: "presence_double", label: "Presenza raddoppiata" },
      ]),
      num("amount", "N", 1, 5, 1),
    ],
    text: (p) => {
      const deck = { you: "del tuo mazzo", foe: "del mazzo dell'avversario", both: "di ogni mazzo" }[s(p, "whose")] ?? "";
      const all = s(p, "which") === "all";
      const subject = all ? `Le carte ${s(p, "whose") === "both" ? "di entrambi i mazzi" : deck}` : `${s(p, "which") === "top" ? "La prima carta" : "L'ultima carta"} ${deck}`;
      const a = n(p, "amount");
      if (s(p, "what") === "presence_double") return `${subject} ${all ? "hanno" : "ha"} la Presenza raddoppiata.`;
      const what = { cost_less: `Costo −${a} (fino a un minimo di 1)`, cost_more: `Costo +${a} (fino a un massimo di 6)`, cost_zero: "Costo 0", presence_more: `+${a} Presenza` }[s(p, "what")] ?? "";
      return `${subject} ${all ? "prendono" : "prende"} ${what}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const a = n(p, "amount");
        const what = s(p, "what");
        const change = (c: ZoneCard): ZoneCard => {
          if (what === "cost_less") return { ...c, cost: Math.max(Math.min(c.cost, 1), c.cost - a) };
          if (what === "cost_more") return { ...c, cost: Math.max(c.cost, Math.min(6, c.cost + a)) };
          if (what === "cost_zero") return { ...c, cost: 0 };
          if (what === "presence_more") return { ...c, presence: c.presence + a };
          return { ...c, presence: doublingHalves(g) ? Math.floor(c.presence / 2) : c.presence * 2 };
        };
        const whose = s(p, "whose");
        const sides: Side[] = whose === "you" ? [self.side] : whose === "foe" ? [otherSide(self.side)] : symmetricSides(g);
        for (const side of sides) {
          const deck = g.s.sides[side].deck;
          if (deck.length === 0) continue;
          const which = s(p, "which");
          const at = which === "all" ? deck.map((_, i) => i) : [which === "top" ? 0 : deck.length - 1];
          for (const i of at) deck[i] = change(deck[i]);
        }
      },
    }),
  },
  {
    code: "arrive_grow_per",
    moment: "arrive",
    label: "Prende Presenza per ogni…",
    params: [num("amount", "Quanto ciascuna", 1, 5, 1), choice("per", "Per ogni", PER_OPTIONS, "covered")],
    text: (p) => `+${n(p, "amount")} Presenza per ogni ${labelOf(PER_TEXTS, s(p, "per"))}.`,
    build: (p) => ({
      arrive: (g, self) => {
        changePresence(g, self, n(p, "amount") * perCount(g, self, s(p, "per")), self);
      },
    }),
  },
  {
    code: "arrive_covered",
    moment: "arrive",
    label: "Agisce sulle carte coperte",
    params: [
      choice("whose", "Di chi", [{ value: "all", label: "tutte" }, { value: "you", label: "le tue" }, { value: "foe", label: "dell'avversario" }]),
      choice("what", "Cosa fa", [
        { value: "grow", label: "prendono +N Presenza" },
        { value: "weaken", label: "perdono N Presenza" },
        { value: "eliminate", label: "vengono eliminate" },
        { value: "move_here", label: "una a caso si sposta in questo quartiere" },
      ]),
      AMOUNT(1, 5),
    ],
    text: (p) => {
      const whose = s(p, "whose");
      const a = n(p, "amount");
      const them = { all: "Tutte le carte coperte in gioco", you: "Le tue carte coperte", foe: "Le carte coperte dell'avversario" }[whose] ?? "";
      const one = { all: "una carta coperta a caso", you: "una tua carta coperta a caso", foe: "una carta coperta dell'avversario a caso" }[whose] ?? "";
      const what = s(p, "what");
      if (what === "move_here") return `Sposta in questo quartiere ${one}.`;
      return `${them} ${{ grow: `prendono +${a} Presenza`, weaken: `perdono ${a} Presenza`, eliminate: "vengono eliminate" }[what] ?? ""}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const whose = s(p, "whose");
        const both = whose === "all" ? symmetricSides(g) : [whose === "you" ? self.side : otherSide(self.side)];
        const covered = g.s.units.filter((u) => u !== self && both.includes(u.side) && isHiddenFrom(g, u, otherSide(u.side)));
        const what = s(p, "what");
        const a = n(p, "amount");
        if (what === "move_here") {
          const u = atRandom(g, covered.filter((x) => x.zone !== self.zone && canMoveTo(g, x, self.zone, self.side)));
          if (u) moveUnit(g, u, self.zone, self.side);
          return;
        }
        for (const u of covered) {
          if (what === "grow") changePresence(g, u, a, self);
          else if (what === "weaken") changePresence(g, u, -a, self);
          else eliminate(g, u, self.side);
        }
      },
    }),
  },
  {
    code: "arrive_destroy_zone",
    moment: "arrive",
    label: "Distrugge questo quartiere",
    params: [choice("cond", "Quando", [{ value: "leading", label: "se sei in vantaggio qui" }, { value: "always", label: "sempre" }, { value: "behind", label: "se sei in svantaggio qui" }])],
    text: (p) => {
      const cond = { leading: "Se sei in vantaggio in questo quartiere, lo distrugge", always: "Distrugge questo quartiere", behind: "Se sei in svantaggio in questo quartiere, lo distrugge" }[s(p, "cond")] ?? "";
      return `${cond}: tutte le carte qui vengono eliminate, anche questa, e nessuno può più giocarci né vincerlo.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const t = computeBoard(g).totals[self.zone];
        const mine = t[self.side];
        const theirs = t[otherSide(self.side)];
        const cond = s(p, "cond");
        if (cond === "leading" && mine <= theirs) return;
        if (cond === "behind" && mine >= theirs) return;
        destroyZone(g, self.zone, self.side);
      },
    }),
  },
  {
    code: "arrive_take_ongoing",
    moment: "arrive",
    label: "Prende dal mazzo avversario una carta «Sempre»",
    params: [choice("double", "Il suo effetto", [{ value: "double", label: "vale doppio" }, { value: "same", label: "resta uguale" }])],
    text: (p) => `Prendi in mano la prima carta con un effetto «Sempre» del mazzo dell'avversario${s(p, "double") === "double" ? ": quando la giochi, il suo effetto vale doppio" : ""}.`,
    build: (p) => ({
      arrive: (g, self) => {
        const deck = g.s.sides[otherSide(self.side)].deck;
        const card = deck.find((c) => momentOfCard(g, c.code) === "ongoing");
        if (!card || g.s.sides[self.side].hand.length >= g.s.rules.handLimit) return;
        deck.splice(deck.indexOf(card), 1);
        const entry = addToHand(g, self.side, card);
        if (entry && s(p, "double") === "double") entry.marks = [{ kind: "double", source: self.uid, amount: 2, turn: g.s.turn }];
      },
    }),
  },
  {
    code: "arrive_disguise",
    moment: "arrive",
    label: "Si traveste nel mazzo avversario",
    params: [],
    text: () =>
      "Esce dal gioco ed entra nel mazzo dell'avversario al posto di una sua carta a caso, con il suo aspetto. Se l'avversario la gioca, a fine partita si rivela: la sua Presenza torna quella scritta su questa carta.",
    build: () => ({
      arrive: (g, self) => {
        const deck = g.s.sides[otherSide(self.side)].deck;
        const victim = atRandom(g, deck.filter((c) => !c.disguise));
        if (!victim || !self.code) return;
        if (!exile(g, self, null)) return;
        deck[deck.indexOf(victim)] = { ...victim, disguise: { code: self.code, presence: self.base } };
      },
    }),
  },
  {
    code: "arrive_force_next",
    moment: "arrive",
    label: "Obbliga le giocate avversarie del prossimo turno",
    params: [
      choice("what", "Cosa succede", [
        { value: "first_elsewhere", label: "la sua prima carta deve andare in un altro quartiere" },
        { value: "autoplay", label: "le sue carte si giocano da sole, a caso" },
      ]),
      choice("cond", "Quando", [{ value: "always", label: "sempre" }, { value: "behind", label: "se sei in svantaggio qui" }, { value: "leading", label: "se sei in vantaggio qui" }]),
    ],
    text: (p) => {
      const cond = { always: "", behind: "Se sei in svantaggio in questo quartiere, nel", leading: "Se sei in vantaggio in questo quartiere, nel" }[s(p, "cond")] || "Nel";
      const what =
        s(p, "what") === "autoplay"
          ? "le carte dell'avversario si giocano da sole: il gioco sceglie a caso quali e dove, finché basta la sua Carica"
          : "l'avversario deve giocare la sua prima carta in un altro quartiere, se può";
      return `${cond} prossimo turno ${what}.`;
    },
    build: (p) => ({
      arrive: (g, self) => {
        const t = computeBoard(g).totals[self.zone];
        const diff = t[self.side] - t[otherSide(self.side)];
        if ((s(p, "cond") === "behind" && diff >= 0) || (s(p, "cond") === "leading" && diff <= 0)) return;
        const side = otherSide(self.side);
        const turn = g.s.turn + 1;
        if (s(p, "what") === "autoplay") g.s.marks.push({ kind: "autoplay", side, turn });
        else g.s.marks.push({ kind: "first_elsewhere", side, zone: self.zone, turn });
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
    params: [num("amount", "Quanto ciascuna (anche negativo)", -5, 5, 1), choice("per", "Per ogni", PER_OPTIONS)],
    text: (p) => `${signed(n(p, "amount"))} Presenza per ogni ${labelOf(PER_TEXTS, s(p, "per"))}.`,
    build: (p) => ({
      ongoing: (g, self, add) => {
        const count = perCount(g, self, s(p, "per"));
        if (count > 0) add(self, n(p, "amount") * count);
      },
      // What it counts from the moment it is in play: kept on the card.
      ...(s(p, "per") === "drawn" || s(p, "per") === "moved"
        ? {
            react: (_g: ZoneGame, self: ZoneUnit, ev: ZoneEvent) => {
              if (s(p, "per") === "drawn" && ev.type === "drawn" && ev.side === self.side) self.memo.per_drawn = (self.memo.per_drawn ?? 0) + 1;
              if (s(p, "per") === "moved" && ev.type === "moved") self.memo.per_moved = (self.memo.per_moved ?? 0) + 1;
            },
          }
        : {}),
    }),
  },
  {
    code: "ongoing_allies",
    moment: "ongoing",
    label: "Rinforza (o indebolisce) le tue carte",
    params: [num("amount", "Quanto (anche negativo)", -5, 5, 1), choice("scope", "Quali", [{ value: "here", label: "le altre tue carte qui" }, { value: "all", label: "tutte le altre tue carte" }]), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `${s(p, "scope") === "here" ? "Le altre tue carte qui" : "Tutte le altre tue carte"} hanno ${signed(n(p, "amount"))} Presenza${when(p)}.`,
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
      choice("who", "Chi", [
        { value: "self", label: "questa carta" },
        { value: "allies_here", label: "le tue carte qui" },
        { value: "allies_all", label: "tutte le tue carte" },
        { value: "all_here", label: "tutte le carte qui, anche avversarie" },
      ]),
      choice("by", "Da chi", [{ value: "foe", label: "dall'avversario" }, { value: "any", label: "da qualsiasi effetto, anche tuo" }]),
    ],
    text: (p) => {
      const what = { eliminate: "eliminate", move: "spostate", weaken: "indebolite", control: "portate dall'altra parte", all: "eliminate, spostate, indebolite né portate dall'altra parte" }[s(p, "from")] ?? "";
      const single = { eliminate: "eliminata", move: "spostata", weaken: "indebolita", control: "portata dall'altra parte", all: "eliminata, spostata, indebolita né portata dall'altra parte" }[s(p, "from")] ?? "";
      const by = s(p, "by") === "any" ? "da nessun effetto" : s(p, "who") === "all_here" ? "dalla parte opposta" : "dall'avversario";
      if (s(p, "who") === "self") return `Questa carta non può essere ${single} ${by}.`;
      const who = { allies_here: "Le tue carte qui", allies_all: "Le tue carte", all_here: "Le carte qui, tue e avversarie," }[s(p, "who")] ?? "";
      return `${who} non possono essere ${what} ${by}.`;
    },
    build: (p) => {
      const from = s(p, "from");
      const who = s(p, "who");
      const covers = (self: ZoneUnit, target: ZoneUnit) =>
        who === "self" ? target === self
        : who === "allies_all" ? target.side === self.side
        : who === "all_here" ? target.zone === self.zone
        : target.side === self.side && target.zone === self.zone;
      // An effect's own side is the target's side for its own cards: «dall'avversario» is the other side of the target.
      const fromWhom = (target: ZoneUnit, by: Side | null) => by !== null && (s(p, "by") === "any" || by !== target.side);
      return {
        guard: (_g, self, action, target, by) => fromWhom(target, by) && covers(self, target) && (from === "all" || from === action),
        guardLoss: (_g, self, target, delta, by) => (fromWhom(target, by) && covers(self, target) && (from === "all" || from === "weaken") ? 0 : delta),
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
    code: "ongoing_play_rule",
    moment: "ongoing",
    label: "Limita le giocate",
    params: [
      choice("rule", "Quale regola", [
        { value: "max_here", label: "chi ha già N carte qui non ne gioca altre qui" },
        { value: "changed_cost", label: "nessuno gioca qui carte con il Costo cambiato" },
        { value: "turn_cost", label: "giochi solo carte con Costo pari al numero del turno" },
        { value: "foe_turn_cost", label: "l'avversario gioca qui solo carte con Costo pari al numero del turno" },
      ]),
      num("count", "N (le carte)", 1, 6, 3),
    ],
    text: (p) => {
      const c = n(p, "count");
      return (
        {
          max_here: `Chi ha già ${c === 1 ? "una carta" : `${c} carte`} dalla sua parte in questo quartiere non può giocarne altre qui.`,
          changed_cost: "Nessuno può giocare in questo quartiere carte con il Costo cambiato.",
          turn_cost: "Puoi giocare solo carte con Costo pari al numero del turno.",
          foe_turn_cost: "L'avversario può giocare in questo quartiere solo carte con Costo pari al numero del turno.",
        }[s(p, "rule")] ?? ""
      );
    },
    build: (p) => ({
      playRule: (g, self, side, zone, card) => {
        const rule = s(p, "rule");
        if (rule === "turn_cost") return side === self.side && card.cost !== g.s.turn ? { blocked: true } : null;
        if (zone !== self.zone) return null;
        if (rule === "max_here") return unitsIn(g, zone, side).length >= n(p, "count") ? { blocked: true } : null;
        if (rule === "foe_turn_cost") return side !== self.side && card.cost !== g.s.turn ? { blocked: true } : null;
        const entry = g.s.sides[side].hand.find((h) => h.card === card);
        const changed = !!entry && (entry.costDelta !== 0 || (g.fx[card.code]?.handCost?.(g, side, card) ?? 0) !== 0);
        return changed ? { blocked: true } : null;
      },
    }),
  },
  {
    code: "ongoing_tokens",
    moment: "ongoing",
    label: "Rinforza le tue pedine",
    params: [AMOUNT(2, 5), choice("scope", "Quali", [{ value: "all", label: "tutte le tue pedine" }, { value: "here", label: "le tue pedine qui" }])],
    text: (p) => `${s(p, "scope") === "here" ? "Le tue pedine in questo quartiere" : "Le tue pedine"} hanno +${n(p, "amount")} Presenza.`,
    build: (p) => ({
      ongoing: (g, self, add) => {
        for (const u of allies(g, self, s(p, "scope") === "here").filter((x) => x.code === null)) add(u, n(p, "amount"));
      },
    }),
  },
  {
    code: "ongoing_hide",
    moment: "ongoing",
    label: "Copre le tue carte",
    params: [
      choice("who", "Quali", [{ value: "allies_here", label: "le altre tue carte qui" }, { value: "all_here", label: "le tue carte qui, anche questa" }]),
      choice("until", "Fino a quando", [{ value: "always", label: "finché è in gioco" }, { value: "next_turn", label: "fino alla fine del turno dopo il suo arrivo" }]),
    ],
    text: (p) => {
      const who = s(p, "who") === "allies_here" ? "Le altre tue carte in questo quartiere" : "Le tue carte in questo quartiere, anche questa,";
      const until = s(p, "until") === "always" ? "" : " fino alla fine del turno dopo il suo arrivo";
      return `${who} restano coperte per l'avversario${until}.`;
    },
    build: (p) => ({
      hides: (g, self, unit) => {
        if (s(p, "until") === "next_turn" && g.s.turn > self.turn + 1) return false;
        return unit.zone === self.zone && (unit !== self || s(p, "who") === "all_here");
      },
    }),
  },
  {
    code: "ongoing_nullify",
    moment: "ongoing",
    label: "Le carte qui valgono 0",
    params: [choice("who", "Quali", [{ value: "all", label: "tutte le carte qui, anche questa" }, { value: "foes", label: "le carte avversarie qui" }])],
    text: (p) => (s(p, "who") === "all" ? "Tutte le carte in questo quartiere, anche questa, valgono 0 Presenza." : "Le carte avversarie in questo quartiere valgono 0 Presenza."),
    build: (p) => ({ nullifies: s(p, "who") === "all" ? "all" : "foes" }),
  },
  {
    code: "ongoing_discount",
    moment: "ongoing",
    label: "Sconto (o rincaro) sulle carte da giocare",
    params: [
      num("amount", "Quanto", 1, 5, 1),
      choice("scope", "Dove", [{ value: "here", label: "in questo quartiere" }, { value: "all", label: "in tutti i quartieri" }]),
      choice("who", "Per chi", [{ value: "you", label: "le tue carte, in meno" }, { value: "both", label: "le carte di tutti, in meno" }, { value: "foe", label: "le carte avversarie, in più" }]),
      num("minCost", "Solo le carte di Costo almeno (0 = tutte)", 0, 9, 0),
    ],
    text: (p) => {
      const who = { you: "Le tue carte", both: "Tutte le carte", foe: "Le carte dell'avversario" }[s(p, "who")] ?? "";
      const min = n(p, "minCost") > 0 ? ` di Costo ${n(p, "minCost")} o più` : "";
      const how = s(p, "who") === "foe" ? "in più" : "in meno";
      return `${who}${min} costano ${n(p, "amount")} ${how}${s(p, "scope") === "here" ? " in questo quartiere" : ""}.`;
    },
    build: (p) => ({
      playRule: (_g, self, side, zone, card) => {
        if (s(p, "scope") === "here" && zone !== self.zone) return null;
        if (card.cost < n(p, "minCost")) return null;
        const who = s(p, "who");
        if (who === "you" && side !== self.side) return null;
        if (who === "foe" && side === self.side) return null;
        return { costDelta: who === "foe" ? n(p, "amount") : -n(p, "amount") };
      },
    }),
  },
  {
    code: "ongoing_zone_total",
    moment: "ongoing",
    label: "Cambia il totale di un quartiere (anche dei vicini)",
    params: [
      choice("where", "Dove", ZONE_WHERE, "adjacent"),
      choice("side", "Di chi", [{ value: "you", label: "il tuo totale" }, { value: "foe", label: "il totale dell'avversario" }]),
      num("amount", "Quanto (anche negativo)", -6, 10, 3),
      choice("cond", "Quando", CONDITIONS),
    ],
    text: (p) => {
      const where = labelOf(ZONE_WHERE, s(p, "where"));
      const whose = s(p, "side") === "you" ? "il tuo totale" : "il totale dell'avversario";
      return `${capitalized(where)} ${whose} ha ${signed(n(p, "amount"))} Presenza${when(p)}.`;
    },
    build: (p) => ({
      zoneBonus: (g, self, add) => {
        if (!holds(g, self, s(p, "cond"))) return;
        const side = s(p, "side") === "you" ? self.side : otherSide(self.side);
        for (const z of zonesAt(g, self.zone, s(p, "where"))) add(z, side, n(p, "amount"));
      },
    }),
  },
  {
    code: "ongoing_zone_scale",
    moment: "ongoing",
    label: "Raddoppia (o dimezza) il totale di un quartiere",
    params: [
      choice("side", "Di chi", [{ value: "foe", label: "il totale dell'avversario" }, { value: "you", label: "il tuo totale" }]),
      choice("how", "Come", [{ value: "double", label: "raddoppia" }, { value: "half", label: "dimezza" }]),
      choice("where", "Dove", ZONE_WHERE, "here"),
    ],
    text: (p) => {
      const whose = s(p, "side") === "you" ? "il tuo totale" : "il totale dell'avversario";
      return `${capitalized(labelOf(ZONE_WHERE, s(p, "where")))} ${whose} è ${s(p, "how") === "double" ? "raddoppiato" : "dimezzato"}.`;
    },
    build: (p) => ({
      zoneScale: (g, self, scale) => {
        const side = s(p, "side") === "you" ? self.side : otherSide(self.side);
        const double = s(p, "how") === "double" && !doublingHalves(g);
        for (const z of zonesAt(g, self.zone, s(p, "where"))) scale(z, side, double ? 2 : 0.5);
      },
    }),
  },
  {
    code: "ongoing_forfeit",
    moment: "ongoing",
    label: "Nessuno può vincere questo quartiere",
    params: [choice("who", "Chi non può vincerlo", [{ value: "self", label: "tu" }, { value: "foe", label: "l'avversario" }])],
    text: (p) =>
      s(p, "who") === "self"
        ? "Non puoi vincere questo quartiere: quando saresti in vantaggio, non è di nessuno."
        : "L'avversario non può vincere questo quartiere: quando sarebbe in vantaggio, non è di nessuno.",
    build: (p) => ({ forfeit: s(p, "who") === "self" ? "self" : "foe" }),
  },
  {
    code: "ongoing_wrap",
    moment: "ongoing",
    label: "Il primo e l'ultimo quartiere diventano vicini",
    params: [],
    text: () => "Il primo e l'ultimo quartiere sono vicini tra loro (per gli effetti dei quartieri vicini).",
    build: () => ({ wrapsDistricts: true }),
  },
  {
    code: "ongoing_rule",
    moment: "ongoing",
    label: "Una regola per tutti",
    params: [
      choice("rule", "Quale regola", [
        { value: "convert", label: "la prima carta che verrebbe eliminata ogni turno cambia invece lato" },
        { value: "failed_side", label: "una carta che dovrebbe cambiare lato e non ci riesce viene eliminata" },
        { value: "halves", label: "ogni raddoppio di Presenza diventa un dimezzamento" },
        { value: "own", label: "gli effetti che colpiscono entrambi i lati colpiscono solo il tuo" },
        { value: "foe", label: "gli effetti che colpiscono entrambi i lati colpiscono solo l'avversario" },
        { value: "random_here", label: "le scelte a caso delle tue carte preferiscono questo quartiere" },
        { value: "hand_strongest", label: "gli effetti da questo quartiere sulla tua mano scelgono la carta più forte" },
        { value: "covered_room", label: "le tue carte coperte non occupano posto" },
        { value: "must_play", label: "entrambi devono giocare almeno una carta per turno" },
        { value: "first_elsewhere", label: "la prima carta di ogni turno va in un altro quartiere" },
      ]),
    ],
    text: (p) =>
      ({
        convert: "La prima carta che verrebbe eliminata in ogni turno (di chiunque) passa invece dall'altra parte, se lì c'è posto.",
        failed_side: "Ogni carta che dovrebbe passare dall'altra parte ma non ci riesce viene eliminata.",
        halves: "Ogni volta che la Presenza di una carta dovrebbe raddoppiare, viene invece dimezzata.",
        own: "Gli effetti che colpiscono entrambi i lati colpiscono solo te e le tue carte.",
        foe: "Gli effetti che colpiscono entrambi i lati colpiscono solo l'avversario e le sue carte.",
        random_here: "Quando possibile, le scelte a caso degli effetti delle tue carte cadono su questo quartiere.",
        hand_strongest: "Se una carta avversaria in questo quartiere sceglie una carta della tua mano, può scegliere solo quella con più Presenza.",
        covered_room: "Le tue carte coperte non occupano posto nei quartieri.",
        must_play: "Entrambi i giocatori devono giocare almeno una carta per turno, se possono: chi non gioca niente ne gioca una a caso.",
        first_elsewhere: "In ogni turno la prima carta di entrambi i giocatori deve andare in un altro quartiere, se può: altrimenti la sposta il gioco.",
      })[s(p, "rule")] ?? "",
    build: (p) => ({ rule: s(p, "rule") as NonNullable<ZoneEffect["rule"]> }),
  },
  {
    code: "ongoing_negative",
    moment: "ongoing",
    label: "Presenza sotto 0",
    params: [num("amount", "Presenza in meno di quella scritta", 0, 9, 0)],
    text: (p) => `La sua Presenza può scendere sotto 0 e conta così nel totale del quartiere${n(p, "amount") > 0 ? `; ha ${n(p, "amount")} Presenza in meno di quella scritta` : ""}.`,
    build: (p) => ({
      negative: true,
      ...(n(p, "amount") > 0 ? { ongoing: (g: ZoneGame, self: ZoneUnit, add: (u: ZoneUnit, d: number) => void) => add(self, -n(p, "amount")) } : {}),
    }),
  },
  {
    code: "ongoing_double",
    moment: "ongoing",
    label: "Presenza doppia (o dimezzata)",
    params: [
      choice("who", "A chi", [
        { value: "self", label: "questa carta" },
        { value: "cheapest", label: "le tue carte con il Costo più basso" },
        { value: "allies_here", label: "le altre tue carte qui" },
        { value: "foes_here", label: "le carte avversarie qui" },
      ]),
      choice("mode", "Come", [{ value: "double", label: "raddoppia" }, { value: "halve", label: "dimezza" }]),
      choice("cond", "Quando", CONDITIONS),
    ],
    text: (p) => {
      const who = { self: "Questa carta ha", cheapest: "Le tue carte con il Costo più basso hanno", allies_here: "Le altre tue carte qui hanno", foes_here: "Le carte avversarie qui hanno" }[s(p, "who")] ?? "";
      const how = s(p, "mode") === "double" ? "il doppio della" : "la metà della";
      return `${who} ${how} Presenza (senza contare gli altri effetti «Sempre»)${when(p)}.`;
    },
    build: (p) => ({
      ongoing: (g, self, add) => {
        if (!holds(g, self, s(p, "cond"))) return;
        const who = s(p, "who");
        let hit: ZoneUnit[];
        if (who === "self") hit = [self];
        else if (who === "allies_here") hit = allies(g, self, true);
        else if (who === "foes_here") hit = foes(g, self, true);
        else {
          const mine = unitsOf(g, self.side).filter((u) => u.code !== null);
          const low = Math.min(...mine.map((u) => u.cost));
          hit = mine.filter((u) => u.cost === low);
        }
        const double = s(p, "mode") === "double" && !doublingHalves(g);
        for (const u of hit) {
          const base = Math.max(0, basePresence(g, u));
          add(u, double ? base : -Math.floor(base / 2));
        }
      },
    }),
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
    label: "Cresce (o cala)",
    params: [
      num("amount", "Quanto (anche negativo)", -5, 5, 1),
      choice("cond", "Quando", CONDITIONS, "losing"),
      choice("otherwise", "Altrimenti", [{ value: "nothing", label: "niente" }, { value: "silence", label: "perde il suo effetto" }]),
    ],
    text: (p) => `A fine turno: ${signed(n(p, "amount"))} Presenza${when(p)}${s(p, "otherwise") === "silence" && s(p, "cond") !== "always" ? "; altrimenti perde il suo effetto" : ""}.`,
    build: (p) => ({
      endTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) changePresence(g, self, n(p, "amount"), self);
        else if (s(p, "otherwise") === "silence") silence(g, self, self.side);
      },
    }),
  },
  {
    code: "end_unspent",
    moment: "end_turn",
    label: "Usa la Carica avanzata",
    params: [
      choice("whose", "Di chi", [{ value: "you", label: "la tua" }, { value: "foe", label: "dell'avversario" }]),
      choice("mode", "Cosa fa", [
        { value: "grow", label: "+N Presenza a questa carta per ogni Carica avanzata" },
        { value: "weaken_here", label: "per ogni Carica avanzata, −N a una carta avversaria a caso qui" },
        { value: "carry", label: "il prossimo turno +N Carica per ogni Carica avanzata" },
        { value: "double", label: "raddoppia la sua Presenza se ne è avanzata" },
        { value: "transform", label: "diventa un personaggio a caso di Costo pari alla Carica avanzata" },
      ]),
      num("amount", "N", 1, 5, 1),
    ],
    text: (p) => {
      const a = n(p, "amount");
      const foe = s(p, "whose") === "foe";
      const left = foe ? "avanzata all'avversario" : "che ti è avanzata";
      const any = foe ? "all'avversario è avanzata Carica" : "ti è avanzata Carica";
      const what =
        {
          grow: `+${a} Presenza per ogni Carica ${left}`,
          weaken_here: `per ogni Carica ${left}, −${a} Presenza a una carta avversaria a caso in questo quartiere`,
          carry: `il prossimo turno hai +${a} Carica per ogni Carica ${left}`,
          double: `raddoppia la sua Presenza se ${any}`,
          transform: `se ${any}, diventa un personaggio a caso con Costo pari alla Carica ${foe ? "avanzata all'avversario" : "avanzata"}`,
        }[s(p, "mode")] ?? "";
      return `A fine turno: ${what}.`;
    },
    build: (p) => ({
      endTurn: (g, self) => {
        const left = unspentCharge(g, s(p, "whose") === "foe" ? otherSide(self.side) : self.side);
        if (left <= 0) return;
        const a = n(p, "amount");
        const mode = s(p, "mode");
        if (mode === "grow") changePresence(g, self, a * left, self);
        else if (mode === "carry") addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: a * left });
        else if (mode === "double") changePresence(g, self, Math.max(0, presenceOf(g, self)), self);
        else if (mode === "transform") {
          const card = randomPoolCard(g, (c) => c.cost === left);
          if (card) transform(g, self, card, false);
        } else {
          for (let i = 0; i < left; i++) {
            const foe = atRandom(g, unitsIn(g, self.zone, otherSide(self.side)));
            if (foe) changePresence(g, foe, -a, self);
          }
        }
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
    code: "end_eliminate",
    moment: "end_turn",
    label: "Elimina una carta",
    params: [
      choice("target", "Quale", [
        { value: "foe_weakest_here", label: "la carta avversaria più debole qui" },
        { value: "foe_strongest_here", label: "la carta avversaria più forte qui" },
        { value: "foe_random_here", label: "una carta avversaria a caso qui" },
        { value: "self", label: "questa carta" },
      ]),
      num("max", "Solo se ha Presenza fino a (0 = qualsiasi)", 0, 20, 0),
      choice("cond", "Quando", CONDITIONS, "foe_alone"),
    ],
    text: (p) => {
      const who = { foe_weakest_here: "la carta avversaria più debole qui", foe_strongest_here: "la carta avversaria più forte qui", foe_random_here: "una carta avversaria a caso qui", self: "questa carta" }[s(p, "target")] ?? "";
      return `A fine turno${when(p)}: elimina ${who}${upTo(n(p, "max"))}.`;
    },
    build: (p) => ({
      endTurn: (g, self) => {
        if (!holds(g, self, s(p, "cond"))) return;
        for (const u of targets(g, self, s(p, "target"), () => {}, fitsMax(g, n(p, "max"))).filter(fitsMax(g, n(p, "max")))) eliminate(g, u, self.side);
      },
    }),
  },
  {
    code: "end_absorb_hand",
    moment: "end_turn",
    label: "Fonde con sé la carta più economica della mano",
    params: [],
    text: () => "A fine turno, in gioco o nella tua mano: fonde con sé la carta di Costo più basso della tua mano e ne prende la Presenza.",
    build: () => {
      const cheapest = (g: ZoneGame, side: Side, not: ZoneHandCard | null) => {
        const hand = g.s.sides[side].hand.filter((h) => h !== not);
        const low = Math.min(...hand.map((h) => h.card.cost + h.costDelta));
        return atRandom(g, hand.filter((h) => h.card.cost + h.costDelta === low));
      };
      const take = (g: ZoneGame, side: Side, h: ZoneHandCard) => {
        exileCard(g, side, h.card);
        return Math.max(0, h.card.presence + h.bonus);
      };
      return {
        endTurn: (g, self) => {
          const h = cheapest(g, self.side, null);
          if (h) changePresence(g, self, take(g, self.side, h), self);
        },
        handEndTurn: (g, side, entry) => {
          const h = cheapest(g, side, entry);
          if (h) entry.bonus += take(g, side, h);
        },
      };
    },
  },
  {
    code: "end_move_self",
    moment: "end_turn",
    label: "Si sposta",
    params: [choice("dest", "Dove", MOVE_DESTS), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `A fine turno${when(p)}: si sposta ${labelOf(MOVE_DESTS, s(p, "dest"))}.`,
    build: (p) => ({
      endTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) moveSelf(g, self, s(p, "dest"));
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
    code: "start_hook",
    moment: "start_turn",
    label: "Si aggancia a una tua carta",
    params: [],
    text: () => "All'inizio di ogni turno si aggancia alla tua altra carta più forte qui; quando questa carta viene spostata, quella la segue, se può.",
    build: () => ({
      startTurn: (g, self) => {
        const board = computeBoard(g);
        const best = allies(g, self, true).sort((x, y) => (board.presence.get(y.uid) ?? 0) - (board.presence.get(x.uid) ?? 0) || x.order - y.order)[0];
        if (best) self.memo.hooked = best.uid;
        else delete self.memo.hooked;
      },
      react: (g, self, ev) => {
        if (ev.type !== "moved" || ev.unit !== self || self.memo.hooked === undefined) return;
        const hooked = g.s.units.find((u) => u.uid === self.memo.hooked);
        if (hooked && hooked.zone === ev.from) moveUnit(g, hooked, ev.to, self.side);
      },
    }),
  },
  {
    code: "start_move_self",
    moment: "start_turn",
    label: "Si sposta",
    params: [choice("dest", "Dove", MOVE_DESTS), choice("cond", "Quando", CONDITIONS)],
    text: (p) => `A inizio turno${when(p)}: si sposta ${labelOf(MOVE_DESTS, s(p, "dest"))}.`,
    build: (p) => ({
      startTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) moveSelf(g, self, s(p, "dest"));
      },
    }),
  },
  {
    code: "start_eliminate_self",
    moment: "start_turn",
    label: "Si elimina da sola",
    params: [choice("cond", "Quando", CONDITIONS)],
    text: (p) => `A inizio turno${when(p)}: si elimina da sola.`,
    build: (p) => ({
      startTurn: (g, self) => {
        if (holds(g, self, s(p, "cond"))) eliminate(g, self, self.side);
      },
    }),
  },
  {
    code: "start_charge",
    moment: "start_turn",
    label: "Carica in più",
    params: [num("amount", "Quanta", 1, 4, 1), choice("cond", "Quando", CONDITIONS, "losing")],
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
    params: [AMOUNT(1, 5), choice("where", "Dove", [{ value: "here", label: "qui" }, { value: "all", label: "ovunque" }])],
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
    params: [AMOUNT(1, 5), choice("mode", "Cosa succede", [{ value: "grow", label: "questa carta cresce" }, { value: "weaken", label: "quella carta si indebolisce" }])],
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
        { value: "draw", label: "peschi N carte" },
        { value: "charge", label: "hai +N Carica il turno dopo" },
        { value: "weaken_all", label: "tutte le altre carte in gioco perdono N Presenza" },
        { value: "foe_eliminate", label: "elimina una carta avversaria a caso in questo quartiere" },
        { value: "revive_random", label: "torna in gioco in un quartiere a caso più forte" },
        { value: "revive_half", label: "torna in gioco in un quartiere a caso con metà Presenza" },
        { value: "hand_weaker", label: "torna in mano con Costo −1 e Presenza −1" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) => {
      const a = n(p, "amount");
      const what =
        {
          hand: `torna nella tua mano con +${a} Presenza`,
          revive: `torna in gioco in questo quartiere con +${a} Presenza`,
          tokens: `lascia ${a === 1 ? "una pedina" : `${a} pedine`} da 2 Presenza in questo quartiere`,
          draw: `pesca ${a === 1 ? "una carta" : `${a} carte`}`,
          charge: `il prossimo turno hai +${a} Carica`,
          weaken_all: `tutte le altre carte in gioco, tue e avversarie, perdono ${a} Presenza`,
          foe_eliminate: "elimina una carta avversaria a caso in questo quartiere",
          revive_random: `torna in gioco in un quartiere a caso dove hai posto, con +${a} Presenza`,
          revive_half: "torna in gioco in un quartiere a caso dove hai posto, con metà della sua Presenza scritta",
          hand_weaker: "torna nella tua mano con Costo −1 e Presenza −1",
        }[s(p, "mode")] ?? "";
      return `Quando viene eliminata: ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "eliminated" || ev.unit !== self) return;
        const st = g.s.sides[self.side];
        const card = cardOfUnit(self);
        const mode = s(p, "mode");
        const a = n(p, "amount");
        if (mode === "tokens") {
          for (let i = 0; i < a; i++) addToken(g, self.side, ev.zone, "Pedina", 2);
          return;
        }
        if (mode === "draw") {
          for (let i = 0; i < a; i++) drawCard(g, self.side);
          return;
        }
        if (mode === "charge") {
          addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: a });
          return;
        }
        if (mode === "weaken_all") {
          const both = symmetricSides(g);
          for (const u of g.s.units.filter((x) => both.includes(x.side))) changePresence(g, u, -a, self);
          return;
        }
        if (mode === "foe_eliminate") {
          const foe = atRandom(g, unitsIn(g, ev.zone, otherSide(self.side)));
          if (foe) eliminate(g, foe, self.side);
          return;
        }
        if (!card || !st.eliminated.includes(self)) return;
        const randomZone = () => atRandom(g, g.s.districts.map((_, z) => z).filter((z) => freeSlots(g, z, self.side) > 0));
        let back: unknown = null;
        if (mode === "hand") back = addToHand(g, self.side, card, 0, a);
        else if (mode === "hand_weaker") back = addToHand(g, self.side, card, -1, -1);
        else if (mode === "revive") back = putIntoPlay(g, self.side, ev.zone, card, a);
        else {
          const zone = randomZone();
          const bonus = mode === "revive_half" ? -(card.presence - Math.floor(card.presence / 2)) : a;
          if (zone !== null) back = putIntoPlay(g, self.side, zone, card, bonus);
        }
        if (back) st.eliminated = st.eliminated.filter((u) => u !== self);
      },
    }),
  },
  {
    code: "react_ally_eliminated",
    moment: "react",
    label: "Quando un'altra tua carta viene eliminata",
    params: [
      AMOUNT(2, 5),
      choice("mode", "Cosa succede", [
        { value: "grow", label: "questa carta prende +N Presenza" },
        { value: "draw", label: "peschi una carta" },
        { value: "retaliate", label: "elimini una carta avversaria a caso in quel quartiere" },
        { value: "copy", label: "una sua copia entra in gioco in un quartiere a caso" },
      ]),
      choice("by", "Da chi", [{ value: "any", label: "da chiunque" }, { value: "foe", label: "solo dall'avversario" }]),
    ],
    text: (p) => {
      const by = s(p, "by") === "foe" ? " dall'avversario" : "";
      const what =
        {
          grow: `+${n(p, "amount")} Presenza`,
          draw: "pesca una carta",
          retaliate: "elimina una carta avversaria a caso in quel quartiere",
          copy: "una sua copia entra in gioco in un quartiere a caso dove hai posto",
        }[s(p, "mode")] ?? "";
      return `Quando un'altra tua carta viene eliminata${by}: ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "eliminated" || ev.unit === self || ev.unit.side !== self.side) return;
        if (s(p, "by") === "foe" && ev.by !== otherSide(self.side)) return;
        const mode = s(p, "mode");
        if (mode === "grow") changePresence(g, self, n(p, "amount"), self);
        else if (mode === "draw") drawCard(g, self.side);
        else if (mode === "retaliate") {
          const foe = atRandom(g, unitsIn(g, ev.zone, otherSide(self.side)));
          if (foe) eliminate(g, foe, self.side);
        } else {
          const card = cardOfUnit(ev.unit);
          const zone = atRandom(g, g.s.districts.map((_, z) => z).filter((z) => freeSlots(g, z, self.side) > 0));
          if (card && zone !== null) putIntoPlay(g, self.side, zone, copyOf(card));
        }
      },
    }),
  },
  {
    code: "react_gained",
    moment: "react",
    label: "Quando una carta guadagna Presenza",
    params: [
      choice("who", "Chi guadagna", [
        { value: "self", label: "questa carta" },
        { value: "ally", label: "un'altra tua carta" },
        { value: "ally_here", label: "un'altra tua carta in questo quartiere" },
        { value: "foe", label: "una carta avversaria" },
      ]),
      choice("mode", "Cosa succede", [
        { value: "grow", label: "questa carta prende +N Presenza" },
        { value: "same", label: "questa carta prende altrettanta Presenza" },
        { value: "give", label: "un'altra tua carta a caso prende +N Presenza" },
        { value: "pass", label: "la carta che guadagna lo passa invece alle altre carte del suo lato" },
      ]),
      AMOUNT(1, 5),
    ],
    text: (p) => {
      if (s(p, "mode") === "pass") {
        const whose = { self: "questa carta", ally: "un'altra tua carta", ally_here: "un'altra tua carta in questo quartiere", foe: "una carta avversaria" }[s(p, "who")] ?? "";
        return `Quando ${whose} dovrebbe guadagnare Presenza in modo permanente, la guadagnano invece tutte le altre carte del suo lato.`;
      }
      const who = { self: "guadagna", ally: "un'altra tua carta guadagna", ally_here: "un'altra tua carta in questo quartiere guadagna", foe: "una carta avversaria guadagna" }[s(p, "who")] ?? "";
      const a = n(p, "amount");
      const what = { grow: `+${a} Presenza`, same: s(p, "who") === "self" ? "ne guadagna altrettanta in più" : "questa carta ne guadagna altrettanta", give: `+${a} Presenza a un'altra tua carta a caso` }[s(p, "mode")] ?? "";
      return `Quando ${who} Presenza (in modo permanente): ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "gained" || ev.source?.memo.gain_chain) return;
        const who = s(p, "who");
        const u = ev.unit;
        const fits =
          who === "self" ? u === self
          : who === "foe" ? u.side !== self.side
          : u !== self && u.side === self.side && (who === "ally" || u.zone === self.zone);
        if (!fits) return;
        inGainChain(self, () => {
          const mode = s(p, "mode");
          if (mode === "pass") {
            u.bonus -= ev.amount;
            for (const other of unitsOf(g, u.side).filter((x) => x !== u)) changePresence(g, other, ev.amount, self);
          } else if (mode === "same") changePresence(g, self, ev.amount, self);
          else if (mode === "grow") changePresence(g, self, n(p, "amount"), self);
          else {
            const other = atRandom(g, allies(g, self, false).filter((x) => x !== u));
            if (other) changePresence(g, other, n(p, "amount"), self);
          }
        });
      },
    }),
  },
  {
    code: "react_drawn",
    moment: "react",
    label: "Quando qualcuno pesca",
    params: [
      choice("who", "Chi pesca", [{ value: "foe", label: "l'avversario" }, { value: "you", label: "tu" }, { value: "any", label: "chiunque" }]),
      choice("which", "Quali pescate", [
        { value: "all", label: "tutte" },
        { value: "extra", label: "solo quelle fuori dalla pescata di inizio turno" },
      ]),
      choice("mode", "Cosa succede", [
        { value: "grow", label: "questa carta prende +N Presenza" },
        { value: "give", label: "un'altra tua carta a caso prende +N Presenza" },
      ]),
      AMOUNT(1, 5),
      choice("limit", "Quante volte", LIMITS),
    ],
    text: (p) => {
      const who = { foe: "l'avversario pesca", you: "peschi", any: "qualcuno pesca" }[s(p, "who")] ?? "";
      const extra = s(p, "which") === "extra" ? " fuori dalla pescata di inizio turno" : "";
      const a = n(p, "amount");
      const what = s(p, "mode") === "grow" ? `+${a} Presenza` : `+${a} Presenza a un'altra tua carta a caso`;
      return `Quando ${who} una carta${extra}: ${what}${limitText(s(p, "limit"))}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "drawn") return;
        const who = s(p, "who");
        if ((who === "you" && ev.side !== self.side) || (who === "foe" && ev.side === self.side)) return;
        if (s(p, "which") === "extra" && ev.start) return;
        if (!withinLimit(g, self, `drawn_${self.uid}`, s(p, "limit"))) return;
        const target = s(p, "mode") === "grow" ? self : atRandom(g, allies(g, self, false));
        if (target) changePresence(g, target, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_returned",
    moment: "react",
    label: "Quando una carta torna in mano",
    params: [
      choice("who", "Quale", [{ value: "self", label: "questa carta" }, { value: "ally", label: "una tua carta (anche questa)" }]),
      choice("mode", "Cosa succede", [
        { value: "draw", label: "peschi una carta" },
        { value: "boost_card", label: "la carta tornata prende +N Presenza (per quando la rigiochi)" },
        { value: "cheaper", label: "la carta tornata costa N in meno" },
        { value: "weaken_here", label: "una carta avversaria a caso in questo quartiere perde N" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) => {
      const a = n(p, "amount");
      const self = s(p, "who") === "self";
      const what =
        {
          draw: "pesca una carta",
          boost_card: `${self ? "quando la rigiochi ha" : "quella carta prende"} +${a} Presenza`,
          cheaper: `${self ? "costa" : "quella carta costa"} ${a} in meno`,
          weaken_here: `una carta avversaria a caso in questo quartiere perde ${a} Presenza`,
        }[s(p, "mode")] ?? "";
      return `Quando ${self ? "torna" : "una tua carta torna"} nella tua mano: ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "returned" || ev.unit.side !== self.side) return;
        if (s(p, "who") === "self" && ev.unit !== self) return;
        const mode = s(p, "mode");
        const a = n(p, "amount");
        const entry = g.s.sides[self.side].hand.find((h) => h.hid === ev.hid);
        if (mode === "draw") drawCard(g, self.side);
        else if (mode === "boost_card") {
          if (entry) entry.bonus += a;
        } else if (mode === "cheaper") {
          if (entry) entry.costDelta -= a;
        } else {
          // Its district: where the returned card was, if it is this one (no longer in play).
          const zone = ev.unit === self ? ev.unit.zone : self.zone;
          const foe = atRandom(g, unitsIn(g, zone, otherSide(self.side)));
          if (foe) changePresence(g, foe, -a, self);
        }
      },
    }),
  },
  {
    code: "react_silenced",
    moment: "react",
    label: "Quando una carta perde l'effetto",
    params: [
      choice("who", "Quale", [{ value: "ally", label: "un'altra tua carta" }, { value: "any", label: "un'altra carta qualsiasi" }]),
      choice("mode", "Cosa succede", [
        { value: "take", label: "questa carta prende quell'effetto al posto del suo" },
        { value: "grow", label: "questa carta prende +N Presenza" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) => {
      const who = s(p, "who") === "ally" ? "un'altra tua carta" : "un'altra carta";
      const what = s(p, "mode") === "take" ? "questa carta prende quell'effetto, al posto del suo" : `+${n(p, "amount")} Presenza`;
      return `Quando ${who} perde il suo effetto: ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "silenced" || ev.unit === self || (s(p, "who") === "ally" && ev.unit.side !== self.side)) return;
        if (s(p, "mode") === "grow") changePresence(g, self, n(p, "amount"), self);
        else if (ev.unit.effect) {
          self.effect = ev.unit.effect;
          self.memo = {};
        }
      },
    }),
  },
  {
    code: "react_hand_added",
    moment: "react",
    label: "Quando una carta entra in una mano non dal mazzo",
    params: [
      choice("who", "In quale mano", [{ value: "foe", label: "dell'avversario" }, { value: "you", label: "la tua" }, { value: "any", label: "qualsiasi" }]),
      AMOUNT(1, 5),
      choice("limit", "Quante volte", LIMITS),
    ],
    text: (p) => {
      const where = { foe: "nella mano dell'avversario", you: "nella tua mano", any: "in una mano" }[s(p, "who")] ?? "";
      return `Quando ${where} entra una carta che non viene dal mazzo: +${n(p, "amount")} Presenza${limitText(s(p, "limit"))}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "hand_added") return;
        const who = s(p, "who");
        if ((who === "foe" && ev.side === self.side) || (who === "you" && ev.side !== self.side)) return;
        if (!withinLimit(g, self, `hand_added_${self.uid}`, s(p, "limit"))) return;
        changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_shuffled",
    moment: "react",
    label: "Quando un mazzo viene mescolato",
    params: [
      choice("whose", "Quale mazzo", [{ value: "any", label: "qualsiasi" }, { value: "you", label: "il tuo" }, { value: "foe", label: "quello dell'avversario" }]),
      choice("mode", "Cosa succede", [{ value: "grow", label: "questa carta prende +N Presenza" }, { value: "weaken_foe", label: "una carta avversaria a caso in gioco perde N Presenza" }]),
      AMOUNT(2, 5),
    ],
    text: (p) => {
      const deck = { any: "un mazzo", you: "il tuo mazzo", foe: "il mazzo dell'avversario" }[s(p, "whose")] ?? "";
      const what = s(p, "mode") === "grow" ? `+${n(p, "amount")} Presenza` : `una carta avversaria a caso in gioco perde ${n(p, "amount")} Presenza`;
      return `Ogni volta che ${deck} viene mescolato: ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "shuffled") return;
        const whose = s(p, "whose");
        if ((whose === "you" && ev.side !== self.side) || (whose === "foe" && ev.side === self.side)) return;
        if (s(p, "mode") === "grow") changePresence(g, self, n(p, "amount"), self);
        else {
          const foe = atRandom(g, foes(g, self, false));
          if (foe) changePresence(g, foe, -n(p, "amount"), self);
        }
      },
    }),
  },
  {
    code: "react_moved",
    moment: "react",
    label: "Quando viene spostata",
    params: [AMOUNT(2, 5), choice("mode", "Cosa succede", [{ value: "grow", label: "+N Presenza, ogni volta" }, { value: "destroy_from", label: "la prima volta distrugge il quartiere da cui parte" }, { value: "switch_side", label: "passa dalla parte dell'avversario" }])],
    text: (p) =>
      s(p, "mode") === "switch_side"
        ? "Ogni volta che viene spostata, passa dalla parte dell'avversario, se lì c'è posto."
        : s(p, "mode") === "destroy_from"
        ? "La prima volta che viene spostata, distrugge il quartiere da cui è partita (tutte le carte lì vengono eliminate e nessuno può più giocarci)."
        : `Ogni volta che viene spostata: +${n(p, "amount")} Presenza.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "moved" || ev.unit !== self) return;
        if (s(p, "mode") === "grow") changePresence(g, self, n(p, "amount"), self);
        else if (s(p, "mode") === "switch_side") changeSide(g, self, null);
        else if (!self.memo.destroyedFrom) {
          self.memo.destroyedFrom = 1;
          destroyZone(g, ev.from, self.side);
        }
      },
    }),
  },
  {
    code: "react_strongest_played",
    moment: "react",
    label: "Colpisce la carta più forte appena giocata",
    params: [AMOUNT(1, 5)],
    text: (p) =>
      `Quando una carta appena giocata (di chiunque) è la più forte in gioco, perde ${n(p, "amount")} Presenza; poi perdono ${n(p, "amount")} Presenza anche tutte le carte già colpite così.`,
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "arrived" || ev.unit === self || ev.unit.code === null) return;
        const board = computeBoard(g);
        const mine = board.presence.get(ev.unit.uid) ?? 0;
        if (g.s.units.some((u) => u !== ev.unit && (board.presence.get(u.uid) ?? 0) > mine)) return;
        const a = n(p, "amount");
        changePresence(g, ev.unit, -a, self);
        for (const u of [...g.s.units]) if (u !== ev.unit && self.memo[`hit:${u.uid}`]) changePresence(g, u, -a, self);
        self.memo[`hit:${ev.unit.uid}`] = 1;
      },
    }),
  },
  {
    code: "react_negative",
    moment: "react",
    label: "Si trasforma sotto 0",
    params: [num("amount", "Presenza della nuova forma", 1, 15, 11)],
    text: (p) => `La sua Presenza può scendere sotto 0; quando succede, diventa una forma senza effetto con ${n(p, "amount")} Presenza.`,
    build: (p) => {
      const check = (g: ZoneGame, self: ZoneUnit) => {
        if (self.memo.transformed || presenceOf(g, self) >= 0) return;
        self.memo.transformed = 1;
        self.base = n(p, "amount");
        self.bonus = 0;
        self.effect = null;
        log(g, `${self.name} si trasforma`, self.uid);
      };
      return {
        negative: true,
        react: (g, self, ev) => {
          if (ev.type !== "drawn") check(g, self);
        },
        endTurn: check,
      };
    },
  },
  {
    code: "deck_save",
    moment: "react",
    label: "Dal mazzo si sacrifica al posto di una tua carta",
    params: [],
    text: () => "Mentre è nel tuo mazzo: quando una tua carta sta per essere eliminata, questa salta in quel quartiere ed è eliminata al suo posto.",
    build: () => ({ deckSave: true }),
  },
  {
    code: "react_discard",
    moment: "react",
    label: "Quando scarti una carta",
    params: [
      AMOUNT(1, 5),
      choice("mode", "Cosa succede", [{ value: "grow", label: "questa carta prende +N Presenza" }, { value: "double", label: "questa carta raddoppia la sua Presenza" }, { value: "draw", label: "peschi una carta" }]),
      choice("limit", "Quante volte", LIMITS),
    ],
    text: (p) => {
      const what = { grow: `+${n(p, "amount")} Presenza`, double: "raddoppia la sua Presenza", draw: "pesca una carta" }[s(p, "mode")] ?? "";
      return `Quando scarti una carta: ${what}${limitText(s(p, "limit"))}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "discarded" || ev.side !== self.side) return;
        if (!withinLimit(g, self, "react_discard", s(p, "limit"))) return;
        if (s(p, "mode") === "double") changePresence(g, self, Math.max(0, presenceOf(g, self)), self);
        else if (s(p, "mode") === "draw") drawCard(g, self.side);
        else changePresence(g, self, n(p, "amount"), self);
      },
    }),
  },
  {
    code: "react_played",
    moment: "react",
    label: "Quando qualcuno gioca una carta (con la carta giocata)",
    params: [
      choice("who", "Chi gioca", [
        { value: "you", label: "tu (un'altra carta)" },
        { value: "foe", label: "l'avversario" },
        { value: "any", label: "chiunque" },
      ]),
      choice("where", "Dove", [{ value: "here", label: "qui" }, { value: "all", label: "ovunque" }]),
      choice("filter", "Quali carte", [
        { value: "any", label: "tutte" },
        { value: "off_turn", label: "di Costo diverso dal numero del turno" },
        { value: "on_turn", label: "di Costo uguale al numero del turno" },
      ]),
      choice("what", "Cosa succede", [
        { value: "self_grow", label: "questa carta prende +N Presenza" },
        { value: "played_grow", label: "la carta giocata prende +N Presenza" },
        { value: "played_weaken", label: "la carta giocata perde N Presenza" },
        { value: "draw", label: "peschi N carte" },
        { value: "discard", label: "scarti N carte a caso dalla tua mano" },
        { value: "charge_up", label: "chi l'ha giocata ha +N Carica il turno dopo" },
        { value: "charge_down", label: "chi l'ha giocata ha −N Carica il turno dopo" },
        { value: "move_played", label: "la carta giocata va in un altro quartiere a caso" },
        { value: "dud_deck", label: "nel mazzo di chi l'ha giocata entrano N personaggi con 0 Presenza" },
        { value: "transform_dud", label: "la carta giocata diventa un personaggio a caso con 0 Presenza" },
      ]),
      AMOUNT(1, 5),
      choice("limit", "Quante volte", LIMITS),
    ],
    text: (p) => {
      const who = { you: "giochi un'altra carta", foe: "l'avversario gioca una carta", any: "qualcuno gioca un'altra carta" }[s(p, "who")] ?? "";
      const where = s(p, "where") === "here" ? " in questo quartiere" : "";
      const filter = { off_turn: " di Costo diverso dal numero del turno", on_turn: " di Costo uguale al numero del turno" }[s(p, "filter")] ?? "";
      const a = n(p, "amount");
      const cards = a === 1 ? "una carta" : `${a} carte`;
      const what =
        {
          self_grow: `+${a} Presenza`,
          played_grow: `la carta giocata prende +${a} Presenza`,
          played_weaken: `la carta giocata perde ${a} Presenza`,
          draw: `pesca ${cards}`,
          discard: `scarta ${cards} a caso dalla tua mano`,
          charge_up: `chi l'ha giocata ha +${a} Carica il turno dopo`,
          charge_down: `chi l'ha giocata ha −${a} Carica il turno dopo`,
          move_played: "la carta giocata va in un altro quartiere a caso",
          dud_deck: `nel mazzo di chi l'ha giocata entra${a === 1 ? " un personaggio a caso" : `no ${a} personaggi a caso`} con 0 Presenza`,
          transform_dud: "la carta giocata diventa un personaggio a caso con 0 Presenza",
        }[s(p, "what")] ?? "";
      return `Quando ${who}${where}${filter}: ${what}${limitText(s(p, "limit"))}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "arrived" || ev.unit === self || !ev.unit.code) return;
        const played = ev.unit;
        const who = s(p, "who");
        if ((who === "you" && played.side !== self.side) || (who === "foe" && played.side === self.side)) return;
        if (s(p, "where") === "here" && played.zone !== self.zone) return;
        if (s(p, "filter") === "off_turn" && played.cost === g.s.turn) return;
        if (s(p, "filter") === "on_turn" && played.cost !== g.s.turn) return;
        if (!withinLimit(g, self, "react_played", s(p, "limit"))) return;
        const a = n(p, "amount");
        const what = s(p, "what");
        if (what === "self_grow") changePresence(g, self, a, self);
        else if (what === "played_grow") changePresence(g, played, a, self);
        else if (what === "played_weaken") changePresence(g, played, -a, self);
        else if (what === "draw") for (let i = 0; i < a; i++) drawCard(g, self.side);
        else if (what === "discard") {
          for (let i = 0; i < a; i++) {
            const pick = atRandom(g, g.s.sides[self.side].hand);
            if (pick) discardFromHand(g, self.side, pick.hid, self.side);
          }
        } else if (what === "charge_up" || what === "charge_down") addMark(g, { kind: "charge", side: played.side, turn: g.s.turn + 1, delta: what === "charge_up" ? a : -a });
        else if (what === "move_played") {
          const z = randomOtherZone(g, played, self.side);
          if (z !== null) moveUnit(g, played, z, self.side);
        } else if (what === "transform_dud") {
          const dud = dudCard(g);
          if (dud) transform(g, played, dud, false);
        } else addCardsToDeck(g, played.side, null, "dud", a, "random");
      },
    }),
  },
  {
    code: "react_zone_move",
    moment: "react",
    label: "Quando una carta si sposta (da qui, verso qui, questa carta)",
    params: [
      choice("who", "Quando", [
        { value: "self", label: "questa carta si sposta" },
        { value: "foe_leaves", label: "una carta avversaria lascia questo quartiere" },
        { value: "foe_enters", label: "una carta avversaria arriva qui spostandosi" },
        { value: "ally_moves", label: "un'altra tua carta si sposta" },
        { value: "any_leaves", label: "un'altra carta lascia questo quartiere" },
        { value: "any_enters", label: "un'altra carta arriva qui spostandosi" },
      ]),
      choice("what", "Cosa succede", [
        { value: "self_grow", label: "questa carta prende +N Presenza" },
        { value: "mover_weaken", label: "la carta che si è spostata perde N Presenza" },
        { value: "mover_eliminate", label: "la carta che si è spostata viene eliminata" },
        { value: "foe_charge", label: "l'avversario ha −N Carica il turno dopo" },
        { value: "foe_rock", label: "l'avversario riceve una Roccia da 0 Presenza dove è arrivata" },
        { value: "dud_deck", label: "nel mazzo avversario entra un personaggio con 0 Presenza" },
        { value: "move_again", label: "la carta che si è spostata si sposta ancora, a caso (una volta per turno)" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) => {
      const who =
        {
          self: "si sposta",
          foe_leaves: "una carta avversaria lascia questo quartiere",
          foe_enters: "una carta avversaria arriva qui spostandosi",
          ally_moves: "un'altra tua carta si sposta",
          any_leaves: "un'altra carta lascia questo quartiere spostandosi",
          any_enters: "un'altra carta arriva qui spostandosi",
        }[s(p, "who")] ?? "";
      const self = s(p, "who") === "self";
      const a = n(p, "amount");
      const what =
        {
          self_grow: `+${a} Presenza`,
          mover_weaken: self ? `−${a} Presenza` : `quella carta perde ${a} Presenza`,
          mover_eliminate: self ? "viene eliminata" : "quella carta viene eliminata",
          foe_charge: `l'avversario ha −${a} Carica il turno dopo`,
          foe_rock: "l'avversario riceve una Roccia da 0 Presenza nel quartiere d'arrivo, se ha posto",
          dud_deck: "nel mazzo dell'avversario entra un personaggio a caso con 0 Presenza",
          move_again: self ? "si sposta ancora in un quartiere a caso (una volta per turno)" : "quella carta si sposta ancora in un quartiere a caso (una volta per turno)",
        }[s(p, "what")] ?? "";
      return `${self ? "Ogni volta che" : "Quando"} ${who}: ${what}.`;
    },
    build: (p) => ({
      react: (g, self, ev) => {
        if (ev.type !== "moved") return;
        const mover = ev.unit;
        const who = s(p, "who");
        const mine = mover.side === self.side;
        const fires =
          who === "self" ? mover === self
          : mover === self ? false
          : who === "foe_leaves" ? !mine && ev.from === self.zone
          : who === "foe_enters" ? !mine && ev.to === self.zone
          : who === "ally_moves" ? mine
          : who === "any_leaves" ? ev.from === self.zone
          : ev.to === self.zone;
        if (!fires) return;
        const a = n(p, "amount");
        const what = s(p, "what");
        if (what === "self_grow") changePresence(g, self, a, self);
        else if (what === "mover_weaken") changePresence(g, mover, -a, self);
        else if (what === "mover_eliminate") eliminate(g, mover, self.side);
        else if (what === "foe_charge") addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: -a });
        else if (what === "foe_rock") addToken(g, otherSide(self.side), ev.to, "Roccia", 0);
        else if (what === "dud_deck") addCardsToDeck(g, otherSide(self.side), null, "dud", 1, "random");
        else {
          // Once a turn for each card it moves, so two of them cannot move each other forever.
          const key = `moved_again_${self.uid}`;
          if (mover.memo[key] === g.s.turn) return;
          mover.memo[key] = g.s.turn;
          const z = randomOtherZone(g, mover, self.side);
          if (z !== null) moveUnit(g, mover, z, self.side);
        }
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
    code: "activate_by_turns",
    moment: "activate",
    label: "Conta i turni in gioco",
    params: [
      choice("mode", "Cosa fa", [
        { value: "weaken", label: "N carte avversarie a caso perdono N Presenza" },
        { value: "grow", label: "questa carta prende +N Presenza" },
        { value: "draw", label: "peschi N carte" },
      ]),
    ],
    text: (p) => {
      const what = { weaken: "N carte avversarie a caso perdono N Presenza", grow: "+N Presenza", draw: "pesca N carte" }[s(p, "mode")] ?? "";
      return `Attivazione: ${what}, dove N è il numero di turni da cui questa carta è in gioco.`;
    },
    build: (p) => ({
      activate: (g, self) => {
        const turns = Math.max(0, g.s.turn - self.turn);
        const mode = s(p, "mode");
        if (mode === "grow") changePresence(g, self, turns, self);
        else if (mode === "draw") for (let i = 0; i < turns; i++) drawCard(g, self.side);
        else {
          const pool = [...unitsOf(g, otherSide(self.side))];
          for (let i = 0; i < turns && pool.length > 0; i++) {
            const u = atRandom(g, pool)!;
            pool.splice(pool.indexOf(u), 1);
            changePresence(g, u, -turns, self);
          }
        }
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
    params: [
      num("amount", "Presenza in più dopo lo spostamento", 0, 5, 0),
      choice("repeat", "Quante volte", [{ value: "match", label: "una volta per partita" }, { value: "turn", label: "una volta per turno, ogni turno" }]),
    ],
    text: (p) => `Attivazione${s(p, "repeat") === "turn" ? " (una volta per turno)" : ""}: spostala in un altro quartiere a tua scelta${n(p, "amount") > 0 ? `, poi +${n(p, "amount")} Presenza` : ""}.`,
    build: (p) => ({
      activateEachTurn: s(p, "repeat") === "turn",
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
    params: [num("count", "Quante", 1, 5, 2)],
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
    params: [num("amount", "Quanta", 1, 6, 2)],
    text: (p) => `Attivazione: il prossimo turno hai +${n(p, "amount")} Carica.`,
    build: (p) => ({ activate: (g, self) => addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: n(p, "amount") }) }),
  },

  {
    code: "activate_paid",
    moment: "activate",
    label: "Attiva pagando Carica (anche ogni turno)",
    params: [
      num("cost", "Costa Carica (0 = gratis)", 0, 6, 1),
      choice("repeat", "Quante volte", [{ value: "turn", label: "una volta per turno, ogni turno" }, { value: "match", label: "una volta per partita" }]),
      choice("what", "Che cosa fa", [
        { value: "grow", label: "questa carta prende +N Presenza" },
        { value: "draw", label: "peschi N carte" },
        { value: "foe_bounce", label: "rimanda in mano all'avversario la sua carta più forte giocata qui in questo turno" },
        { value: "take_back", label: "riprendi in mano l'ultima tua carta scartata o eliminata" },
        { value: "deck_random", label: "mescola N personaggi a caso nel tuo mazzo" },
        { value: "exile_tops", label: "esilia la prima carta di entrambi i mazzi" },
        { value: "foe_draw_costly", label: "l'avversario pesca una carta che gli costa N in più" },
        { value: "weaken_here", label: "−N Presenza alla carta avversaria più forte qui" },
        { value: "double_next", label: "la tua prossima attivazione di un'altra carta scatta due volte" },
        { value: "shuffle", label: "mescola il tuo mazzo" },
        { value: "destroy_zone", label: "distrugge questo quartiere" },
      ]),
      AMOUNT(2, 5),
    ],
    text: (p) => {
      const a = n(p, "amount");
      const cards = a === 1 ? "una carta" : `${a} carte`;
      const what =
        {
          grow: `+${a} Presenza`,
          draw: `pesca ${cards}`,
          foe_bounce: "la carta avversaria più forte giocata qui in questo turno torna nella mano dell'avversario",
          take_back: "riprendi in mano l'ultima tua carta scartata o eliminata",
          deck_random: `mescola ${a === 1 ? "un personaggio a caso" : `${a} personaggi a caso`} fuori dai mazzi nel tuo mazzo`,
          exile_tops: "esilia la prima carta di entrambi i mazzi",
          foe_draw_costly: `l'avversario pesca una carta, che gli costa ${a} in più`,
          weaken_here: `−${a} Presenza alla carta avversaria più forte qui`,
          double_next: "la tua prossima attivazione di un'altra carta scatta due volte",
          shuffle: "mescola il tuo mazzo",
          destroy_zone: "distrugge questo quartiere (tutte le carte qui vengono eliminate, anche questa, e nessuno può più giocarci)",
        }[s(p, "what")] ?? "";
      const price = n(p, "cost") > 0 ? `Costa ${n(p, "cost")} Carica, ` : "Gratis, ";
      return `${price}${s(p, "repeat") === "turn" ? "una volta per turno" : "una volta per partita"}: ${what}.`;
    },
    build: (p) => {
      const what = s(p, "what");
      const a = n(p, "amount");
      const playedHere = (g: ZoneGame, self: ZoneUnit) => foes(g, self, true).filter((u) => u.code !== null && u.turn === g.s.turn);
      const lastLost = (g: ZoneGame, self: ZoneUnit): { card: ZoneCard; from: "discard" | "eliminated"; unit?: ZoneUnit } | null => {
        const st = g.s.sides[self.side];
        const unit = st.eliminated[st.eliminated.length - 1];
        const card = st.discarded[st.discarded.length - 1];
        // The one that went last: eliminations and discards keep no common clock, so the eliminated first.
        if (unit && cardOfUnit(unit)) return { card: cardOfUnit(unit)!, from: "eliminated", unit };
        return card ? { card, from: "discard" } : null;
      };
      return {
        activateCost: n(p, "cost"),
        activateEachTurn: s(p, "repeat") === "turn",
        ...(what === "foe_bounce" ? { canActivate: (g: ZoneGame, self: ZoneUnit) => playedHere(g, self).length > 0 } : {}),
        ...(what === "take_back" ? { canActivate: (g: ZoneGame, self: ZoneUnit) => !!lastLost(g, self) && g.s.sides[self.side].hand.length < g.s.rules.handLimit } : {}),
        ...(what === "weaken_here" ? { canActivate: (g: ZoneGame, self: ZoneUnit) => foes(g, self, true).length > 0 } : {}),
        activate: (g, self) => {
          const st = g.s.sides[self.side];
          if (what === "grow") changePresence(g, self, a, self);
          else if (what === "draw") for (let i = 0; i < a; i++) drawCard(g, self.side);
          else if (what === "foe_bounce") {
            const u = strongest(g, playedHere(g, self));
            if (u) returnToHand(g, u);
          } else if (what === "take_back") {
            const lost = lastLost(g, self);
            if (!lost || !addToHand(g, self.side, lost.card)) return;
            if (lost.from === "eliminated") st.eliminated = st.eliminated.filter((u) => u !== lost.unit);
            else takeFromDiscard(g, self.side, lost.card);
          } else if (what === "deck_random") addCardsToDeck(g, self.side, null, "random", a, "random");
          else if (what === "exile_tops") {
            for (const side of [self.side, otherSide(self.side)]) {
              const top = g.s.sides[side].deck[0];
              if (top) exileCard(g, side, top);
            }
          } else if (what === "double_next") addMark(g, { kind: "double_activation", side: self.side, source: self.uid });
          else if (what === "shuffle") shuffleZoneDeck(g, self.side);
          else if (what === "destroy_zone") destroyZone(g, self.zone, self.side);
          else if (what === "foe_draw_costly") {
            const drawn = drawCard(g, otherSide(self.side));
            if (drawn) drawn.costDelta += a;
          } else {
            const u = strongest(g, foes(g, self, true));
            if (u) changePresence(g, u, -a, self);
          }
        },
      };
    },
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
    code: "game_start_to_deck",
    moment: "game_start",
    label: "Mette carte in un mazzo",
    params: [
      choice("whose", "In quale mazzo", [{ value: "you", label: "tuo" }, { value: "foe", label: "dell'avversario" }]),
      choice("what", "Che carta", DECK_CARDS, "random"),
      num("count", "Quante", 1, 5, 1),
      choice("where", "Dove", [{ value: "random", label: "in un punto a caso" }, { value: "top", label: "in cima" }]),
    ],
    // The tag says «Inizio partita».
    text: (p) => `${capitalized(deckText(p))}.`,
    build: (p) => ({
      gameStart: (g, side, card) => addCardsToDeck(g, s(p, "whose") === "you" ? side : otherSide(side), card, s(p, "what"), n(p, "count"), s(p, "where") === "top" ? "top" : "random"),
    }),
  },
  {
    code: "discard_into_play",
    moment: "discard",
    label: "Entra in gioco quando viene scartata",
    params: [
      num("amount", "Presenza in più", 0, 5, 2),
      num("weaken", "Poi toglie a una carta avversaria lì (0 = niente)", 0, 5, 0),
      num("draw", "Poi peschi (0 = niente)", 0, 4, 0),
    ],
    text: (p) => {
      const w = n(p, "weaken");
      const d = n(p, "draw");
      const then = [w > 0 ? `una carta avversaria a caso lì perde ${w} Presenza` : "", d > 0 ? `peschi ${d === 1 ? "una carta" : `${d} carte`}` : ""].filter(Boolean).join(" e ");
      return `Quando viene scartata: entra in gioco in un quartiere a caso dove hai posto${n(p, "amount") > 0 ? `, con +${n(p, "amount")} Presenza` : ""}${then ? `; poi ${then}` : ""}.`;
    },
    build: (p) => ({
      discarded: (g, side, card) => {
        const zone = atRandom(g, g.s.districts.map((_, z) => z).filter((z) => freeSlots(g, z, side) > 0));
        if (zone === null || !takeFromDiscard(g, side, card)) return;
        const unit = putIntoPlay(g, side, zone, card, n(p, "amount"));
        const foe = n(p, "weaken") > 0 ? atRandom(g, unitsIn(g, zone, otherSide(side))) : null;
        if (foe) changePresence(g, foe, -n(p, "weaken"), unit);
        for (let i = 0; i < n(p, "draw"); i++) drawCard(g, side);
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
    code: "discard_rotate",
    moment: "discard",
    label: "Torna in mano facendo girare i suoi numeri",
    params: [num("a", "Terzo numero", 0, 12, 12), num("b", "Quarto numero", 0, 12, 0)],
    text: (p) => `Quando viene scartata: torna nella tua mano e i suoi quattro numeri girano di un posto, ogni volta (Costo → Presenza → ${n(p, "a")} → ${n(p, "b")} → Costo).`,
    build: (p) => ({
      discarded: (g, side, card) => {
        const st = g.s.sides[side];
        if (st.hand.length >= g.s.rules.handLimit || !takeFromDiscard(g, side, card)) return;
        const key = `rotate:${card.code}`;
        const k = (st.once ?? []).filter((x) => x === key).length + 1;
        const corners = [card.cost, card.presence, n(p, "a"), n(p, "b")];
        const at = (i: number) => corners[(((i - k) % 4) + 4) % 4];
        st.once = [...(st.once ?? []), key];
        addToHand(g, side, card, at(0) - card.cost, at(1) - card.presence);
      },
    }),
  },
  {
    code: "discard_back_to_deck",
    moment: "discard",
    label: "Torna nel mazzo quando viene scartata",
    params: [choice("where", "Dove", [{ value: "random", label: "in un punto a caso" }, { value: "top", label: "in cima (la peschi il turno dopo)" }])],
    text: (p) => (s(p, "where") === "top" ? "Quando viene scartata: torna in cima al tuo mazzo." : "Quando viene scartata: torna nel tuo mazzo, in un punto a caso."),
    build: (p) => ({
      discarded: (g, side, card) => {
        if (takeFromDiscard(g, side, card)) addToDeck(g, side, card, s(p, "where") === "top" ? "top" : "random");
      },
    }),
  },
  {
    code: "hand_cost",
    moment: "hand",
    label: "Costa meno (o più) per ogni…",
    params: [
      choice("mode", "Come", [{ value: "less", label: "costa meno" }, { value: "more", label: "costa di più" }]),
      num("amount", "Quanto ciascuno", 1, 5, 1),
      choice("per", "Per ogni", HAND_COST_PER),
      num("costN", "Quale Costo (per «tua carta in gioco di un certo Costo»)", 0, 6, 3),
      num("min", "Costo minimo (quando costa meno)", 0, 3, 0),
    ],
    text: (p) => {
      const per = s(p, "per") === "allies_cost" ? `tua carta da ${n(p, "costN")} in gioco` : labelOf(HAND_COST_PER, s(p, "per"));
      const min = s(p, "mode") === "less" && n(p, "min") > 0 ? `, fino a un minimo di ${n(p, "min")}` : "";
      return `Costa ${n(p, "amount")} ${s(p, "mode") === "less" ? "in meno" : "in più"} per ogni ${per}${min}.`;
    },
    build: (p) => ({
      handCost: (g, side, card) => {
        const delta = (s(p, "mode") === "less" ? -1 : 1) * n(p, "amount") * handCostCount(g, side, card, s(p, "per"), n(p, "costN"));
        return delta < 0 ? Math.max(delta, Math.min(0, n(p, "min") - card.cost)) : delta;
      },
    }),
  },
  {
    code: "hand_cost_if",
    moment: "hand",
    label: "Costa N a una condizione",
    params: [
      num("cost", "Costa", 0, 6, 1),
      choice("cond", "Quando", [
        { value: "lost_card", label: "se nel turno prima (o in questo) l'avversario ti ha eliminato una carta" },
        { value: "behind", label: "se l'avversario conduce più quartieri di te" },
        { value: "foe_more", label: "se l'avversario ha più carte in gioco di te" },
      ]),
    ],
    text: (p) => {
      const cond = { lost_card: "se nel turno prima (o in questo) l'avversario ti ha eliminato una carta", behind: "se l'avversario conduce più quartieri di te", foe_more: "se l'avversario ha più carte in gioco di te" }[s(p, "cond")] ?? "";
      return `Costa ${n(p, "cost")} ${cond}.`;
    },
    build: (p) => ({
      handCost: (g, side, card) => {
        const cond = s(p, "cond");
        const other = otherSide(side);
        const holds =
          cond === "lost_card" ? g.s.sides[side].eliminated.some((u) => (u.memo.lostTurn ?? -9) >= g.s.turn - 1)
          : cond === "behind" ? zonesLed(g, other) > zonesLed(g, side)
          : unitsOf(g, other).filter((u) => u.code !== null).length > unitsOf(g, side).filter((u) => u.code !== null).length;
        return holds ? Math.min(0, n(p, "cost") - card.cost) : 0;
      },
    }),
  },
  {
    code: "hand_end_turn",
    moment: "hand",
    label: "Cambia mentre resta in mano",
    params: [
      num("cost", "Costo a ogni turno", -5, 5, -1),
      num("presence", "Presenza a ogni turno", -5, 5, -2),
      choice("discard", "Poi", [{ value: "stay", label: "resta in mano" }, { value: "discard", label: "la scarti" }]),
    ],
    text: (p) => {
      const parts = [n(p, "cost") ? `${signed(n(p, "cost"))} Costo` : "", n(p, "presence") ? `${signed(n(p, "presence"))} Presenza` : ""].filter(Boolean);
      if (s(p, "discard") === "discard") return `Se a fine turno è ancora nella tua mano${parts.length ? `: ${parts.join(" e ")}, poi` : ","} la scarti.`;
      return `Per ogni turno che resta nella tua mano, a fine turno: ${parts.length ? parts.join(" e ") : "nessun cambio"}.`;
    },
    build: (p) => ({
      handEndTurn: (g, side, entry) => {
        entry.costDelta += n(p, "cost");
        entry.bonus += n(p, "presence");
        if (s(p, "discard") === "discard") discardFromHand(g, side, entry.hid, side);
      },
    }),
  },
  {
    code: "hand_end_copy",
    moment: "hand",
    label: "In mano copia una carta avversaria",
    params: [],
    text: () => "Se a fine turno è nella tua mano, diventa una copia di una carta avversaria a caso in gioco (Presenza ed effetto), ma tiene il suo Costo.",
    build: () => ({
      handEndTurn: (g, side, entry) => {
        const foe = atRandom(g, unitsOf(g, otherSide(side)).filter((u) => u.code !== null));
        const card = foe && cardOfUnit(foe);
        if (!card) return;
        entry.card = { ...copyOf(card), cost: entry.card.cost };
        entry.bonus = 0;
      },
    }),
  },
  {
    code: "hand_react",
    moment: "hand",
    label: "Reagisce mentre è in mano",
    params: [
      choice("when", "Quando", [{ value: "discard", label: "viene scartata un'altra carta (di chiunque)" }, { value: "foe_draw", label: "l'avversario pesca" }, { value: "you_draw", label: "peschi un'altra carta" }]),
      choice("what", "Cosa fa", [
        { value: "discard_self", label: "si scarta anche lei" },
        { value: "swap_deck", label: "si scambia con una carta a caso del tuo mazzo" },
        { value: "grow", label: "prende +N Presenza" },
        { value: "cheaper", label: "costa N in meno" },
      ]),
      num("amount", "N", 1, 5, 1),
    ],
    text: (p) => {
      const a = n(p, "amount");
      const when = { discard: "viene scartata un'altra carta", foe_draw: "l'avversario pesca", you_draw: "peschi un'altra carta" }[s(p, "when")] ?? "";
      const what = { discard_self: "si scarta anche lei", swap_deck: "si scambia con una carta a caso del tuo mazzo", grow: `prende +${a} Presenza`, cheaper: `costa ${a} in meno` }[s(p, "what")] ?? "";
      return `Mentre è nella tua mano, ogni volta che ${when}: ${what}.`;
    },
    build: (p) => ({
      handReact: (g, side, entry, ev) => {
        const when = s(p, "when");
        const hit =
          when === "discard" ? ev.type === "discarded" && ev.card !== entry.card
          : when === "foe_draw" ? ev.type === "drawn" && ev.side !== side
          : ev.type === "drawn" && ev.side === side && ev.card !== entry.card;
        if (!hit) return;
        const what = s(p, "what");
        const st = g.s.sides[side];
        if (what === "discard_self") discardFromHand(g, side, entry.hid, side);
        else if (what === "grow") entry.bonus += n(p, "amount");
        else if (what === "cheaper") entry.costDelta -= n(p, "amount");
        else if (st.deck.length > 0) {
          const i = Math.floor(g.rng() * st.deck.length);
          const card = st.deck[i];
          st.deck[i] = entry.card;
          entry.card = card;
          entry.costDelta = 0;
          entry.bonus = 0;
        }
      },
    }),
  },
  {
    code: "hand_play_limit",
    moment: "hand",
    label: "Si gioca solo in certi quartieri o turni",
    params: [
      choice("rule", "Dove o quando", [
        { value: "left", label: "solo nel quartiere a sinistra" },
        { value: "center", label: "solo nel quartiere centrale" },
        { value: "right", label: "solo nel quartiere a destra" },
        { value: "by_turn", label: "al più tardi al turno N" },
        { value: "from_turn", label: "solo dal turno N in poi" },
        { value: "tied", label: "solo in un quartiere in parità" },
        { value: "losing", label: "solo in un quartiere dove stai perdendo" },
        { value: "winning", label: "solo in un quartiere dove stai vincendo" },
      ]),
      num("turn", "N (il turno)", 1, 8, 4),
    ],
    text: (p) => {
      const t = n(p, "turn");
      const rule =
        {
          left: "solo nel quartiere a sinistra",
          center: "solo nel quartiere centrale",
          right: "solo nel quartiere a destra",
          by_turn: `al più tardi al turno ${t}`,
          from_turn: `solo dal turno ${t} in poi`,
          tied: "solo in un quartiere dove i due totali sono in parità",
          losing: "solo in un quartiere dove stai perdendo",
          winning: "solo in un quartiere dove stai vincendo",
        }[s(p, "rule")] ?? "";
      return `Si gioca ${rule}.`;
    },
    build: (p) => ({
      playSelf: (g, side, zone) => {
        const last = g.s.districts.length - 1;
        const mine = () => zoneTotal(g, zone, side);
        const theirs = () => zoneTotal(g, zone, otherSide(side));
        switch (s(p, "rule")) {
          case "left": return zone === 0;
          case "center": return zone === Math.floor(g.s.districts.length / 2);
          case "right": return zone === last;
          case "by_turn": return g.s.turn <= n(p, "turn");
          case "from_turn": return g.s.turn >= n(p, "turn");
          case "tied": return mine() === theirs();
          case "losing": return mine() < theirs();
          default: return mine() > theirs();
        }
      },
    }),
  },
  {
    code: "drawn_not_before",
    moment: "drawn",
    label: "Non si pesca prima di un turno",
    params: [num("turn", "Dal turno", 2, 6, 4)],
    text: (p) => `Non si può pescare prima del turno ${n(p, "turn")}: fino ad allora le pescate la saltano e resta nel mazzo.`,
    build: (p) => ({ drawFrom: n(p, "turn") }),
  },
  {
    code: "drawn_effect",
    moment: "drawn",
    label: "Agisce quando la peschi",
    params: [
      choice("mode", "Cosa fa", [
        { value: "grow", label: "prende +N Presenza (la porta in gioco)" },
        { value: "cheaper", label: "costa N in meno" },
        { value: "draw", label: "peschi altre N carte" },
        { value: "foe_discard", label: "l'avversario scarta N carte a caso" },
        { value: "discard_random", label: "si scarta insieme a una carta a caso della tua mano" },
        { value: "reshuffle", label: "la prima volta torna nel mazzo e peschi un'altra carta" },
        { value: "become_deck", label: "diventa una copia di una carta a caso del tuo mazzo, con il suo Costo e la sua Presenza" },
      ]),
      num("amount", "N", 1, 5, 1),
    ],
    text: (p) => {
      const a = n(p, "amount");
      const what =
        {
          grow: `+${a} Presenza`,
          cheaper: `costa ${a} in meno`,
          draw: a === 1 ? "peschi un'altra carta" : `peschi altre ${a} carte`,
          foe_discard: `l'avversario scarta ${a === 1 ? "una carta" : `${a} carte`} a caso`,
          discard_random: "si scarta insieme a una carta a caso della tua mano",
          reshuffle: "la prima volta, torna nel tuo mazzo in un punto a caso e peschi un'altra carta",
          become_deck: "diventa una copia di una carta a caso del tuo mazzo, ma tiene il suo Costo e la sua Presenza",
        }[s(p, "mode")] ?? "";
      return `Quando la peschi: ${what}.`;
    },
    build: (p) => ({
      drawn: (g, side, entry) => {
        const st = g.s.sides[side];
        const a = n(p, "amount");
        const mode = s(p, "mode");
        if (mode === "grow") entry.bonus += a;
        else if (mode === "cheaper") entry.costDelta -= a;
        else if (mode === "draw") for (let i = 0; i < a; i++) drawCard(g, side);
        else if (mode === "foe_discard") {
          const foe = otherSide(side);
          for (let i = 0; i < a; i++) {
            const h = atRandom(g, g.s.sides[foe].hand);
            if (h) discardFromHand(g, foe, h.hid, side);
          }
        } else if (mode === "discard_random") {
          if (!discardFromHand(g, side, entry.hid, side)) return;
          const other = atRandom(g, st.hand);
          if (other) discardFromHand(g, side, other.hid, side);
        } else if (mode === "become_deck") {
          const pick = atRandom(g, st.deck);
          if (pick) entry.card = { ...copyOf(pick), cost: entry.card.cost, presence: entry.card.presence };
        } else {
          const key = `drawn_${entry.card.code}`;
          st.once ??= [];
          if (st.once.includes(key) || !st.hand.includes(entry)) return;
          st.once.push(key);
          st.hand = st.hand.filter((h) => h !== entry);
          addToDeck(g, side, entry.card, "random");
          drawCard(g, side);
        }
      },
    }),
  },
  {
    code: "game_end_effect",
    moment: "game_end",
    label: "Agisce a fine partita",
    params: [
      choice("mode", "Cosa fa", [
        { value: "grow", label: "+N Presenza" },
        { value: "double", label: "raddoppia la sua Presenza" },
        { value: "token", label: "lascia qui una pedina con la sua stessa Presenza" },
        { value: "switch_side", label: "passa dalla parte dell'avversario" },
        { value: "vanish", label: "ha una possibilità su due di sparire" },
        { value: "spread", label: "sposta la sua Presenza dove ti fa vincere quartieri" },
        { value: "invert", label: "cambia segno ai tuoi totali in ogni quartiere" },
        { value: "copy", label: "copia ogni altro effetto di fine partita" },
      ]),
      num("amount", "N", 1, 10, 3),
      choice("cond", "Quando", CONDITIONS),
    ],
    text: (p) => {
      const what =
        {
          grow: `+${n(p, "amount")} Presenza`,
          double: "raddoppia la sua Presenza",
          token: "lascia in questo quartiere una pedina con la sua stessa Presenza, se c'è posto",
          switch_side: "passa dalla parte dell'avversario, se lì c'è posto",
          vanish: "ha una possibilità su due di sparire (esce dalla partita)",
          spread: "sposta la sua Presenza sulle tue carte dei quartieri dove basta per passare in vantaggio, se così ne vinci di più",
          invert: "il tuo totale in ogni quartiere cambia segno (un totale sotto 0 diventa positivo, uno positivo vale 0)",
        }[s(p, "mode")] ?? "";
      if (s(p, "mode") === "copy") return `Ogni volta che un'altra carta (di chiunque) agisce a fine partita, anche questa fa lo stesso${when(p)}.`;
      return `A fine partita${when(p)}: ${what}.`;
    },
    build: (p) => {
      const mode = s(p, "mode");
      if (mode === "copy") return { copiesGameEnd: "all" as const };
      return {
      ...(mode === "invert" ? { invertsTotals: true } : {}),
      gameEnd: (g: ZoneGame, self: ZoneUnit) => {
        if (!holds(g, self, s(p, "cond"))) return;
        const mode = s(p, "mode");
        const now = Math.max(0, presenceOf(g, self));
        if (mode === "grow") changePresence(g, self, n(p, "amount"), self);
        else if (mode === "double") changePresence(g, self, now, self);
        else if (mode === "token") addToken(g, self.side, self.zone, "Copia", now);
        else if (mode === "switch_side") changeSide(g, self, null);
        else if (mode === "spread") spreadPresence(g, self);
        else if (mode === "invert") self.memo.inverted = 1;
        else if (g.rng() < 0.5) exile(g, self, null);
      },
      };
    },
  },
  {
    code: "objective",
    moment: "objective",
    label: "Obiettivo con ricompensa",
    params: [
      choice("goal", "Obiettivo", OBJECTIVE_GOALS.map(({ value, label }) => ({ value, label }))),
      num("goalCount", "N", 0, 40, 2),
      choice("reward", "Ricompensa", OBJECTIVE_REWARDS.map(({ value, label }) => ({ value, label }))),
      num("amount", "Quanto", 1, 5, 1),
    ],
    text: (p) => {
      const c = n(p, "goalCount");
      const a = n(p, "amount");
      const goal = OBJECTIVE_GOALS.find((x) => x.value === s(p, "goal"))?.text(c) ?? "";
      const reward = OBJECTIVE_REWARDS.find((x) => x.value === s(p, "reward"))?.text(a) ?? "";
      const head = `Obiettivo (in mano o in gioco, a fine turno): ${goal}.`;
      return s(p, "reward") === "none" ? head : `${head} Ricompensa, una volta: ${reward}.`;
    },
    build: (p) => ({
      objective: {
        done: (g, side, _card, unit) => OBJECTIVE_GOALS.find((x) => x.value === s(p, "goal"))?.done(g, side, unit, n(p, "goalCount")) ?? false,
        reward: (g, side, card, unit) => OBJECTIVE_REWARDS.find((x) => x.value === s(p, "reward"))?.give(g, side, unit, n(p, "amount"), card),
      },
    }),
  },
];

/** Elixir: its Presenza goes, a district at a time, where it is just enough to take the lead (the cheapest first). */
function spreadPresence(g: ZoneGame, self: ZoneUnit): void {
  const led = (copy: ZoneGame) => zoneLeaders(copy).filter((w) => w === self.side).length;
  const before = led(g);
  const pool = Math.max(0, presenceOf(g, self));
  if (pool === 0) return;
  const gifts: [ZoneUnit, number][] = [[self, -pool]];
  self.bonus -= pool;
  let left = pool;
  const board = computeBoard(g);
  const needs = board.totals
    .map((t, zone) => ({ zone, need: t[otherSide(self.side)] - t[self.side] + 1 }))
    .filter((x) => x.need > 0 && !g.s.districts[x.zone].destroyed)
    .sort((x, y) => x.need - y.need || x.zone - y.zone);
  for (const { zone, need } of needs) {
    if (need > left) break;
    const to = zone === self.zone ? self : unitsIn(g, zone, self.side).filter((u) => !effectOf(g, u)?.fixed).sort((x, y) => x.order - y.order)[0];
    if (!to) continue;
    to.bonus += need;
    gifts.push([to, need]);
    left -= need;
  }
  self.bonus += left;
  if (led(g) <= before) for (const [u, d] of gifts) u.bonus -= d;
  else log(g, `${self.name} sposta la sua Presenza`, self.uid);
}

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
  const { template: code, params, after } = value as { template?: unknown; params?: unknown; after?: unknown };
  const template = typeof code === "string" ? zoneEffectTemplate(code) : null;
  if (!template) throw new Error("unknown effect template");
  if (after !== undefined && after !== null && (after !== "objective" || !ZONE_AFTER_OBJECTIVE_MOMENTS.includes(template.moment))) throw new Error("invalid effect values");
  const on = (value as { on?: unknown }).on;
  if (on !== undefined && on !== null && (typeof on !== "string" || template.moment !== "arrive" || !zoneOnMoment(on))) throw new Error("invalid effect values");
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
  return {
    template: template.code,
    params: out,
    ...(after === "objective" ? { after: "objective" as const } : {}),
    ...(typeof on === "string" ? { on } : {}),
  };
}

/** The text on the card for a spec; null for «Nessun effetto». */
export function describeZoneEffectSpec(spec: ZoneEffectSpec): string | null {
  const template = zoneEffectTemplate(spec.template);
  if (!template || template.code === "none") return null;
  const text = spec.on ? onText(spec.on, template.text(spec.params)) : template.text(spec.params);
  if (spec.after === "objective" && spec.on) return `Dopo l'obiettivo, ${lowerFirst(text)}`;
  if (spec.after !== "objective") return text;
  const rest = lowerFirst(text);
  if (template.moment === "arrive") return `Quando completi l'obiettivo (o al suo arrivo, se l'hai già completato): ${rest}`;
  return `Dopo l'obiettivo, ${rest}`;
}

/** The moment a spec's effect acts in. */
export function zoneEffectSpecMoment(spec: ZoneEffectSpec): ZoneTemplateMoment | null {
  if (spec.on) return zoneOnMoment(spec.on);
  const moment = zoneEffectTemplate(spec.template)?.moment ?? null;
  return spec.after === "objective" && moment === "arrive" ? "objective" : moment;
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
    if (count((x) => zoneEffectSpecMoment(x) === "activate") > 1) throw new Error("two activations");
    if (count((x) => zoneEffectTemplate(x.template)?.moment === "objective") > 1) throw new Error("two objectives");
  }
  if (specs.some((x) => x.after) && !specs.some((x) => zoneEffectTemplate(x.template)?.moment === "objective")) throw new Error("reward without objective");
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
    // One activation per card (checkZoneCardEffect): its cost and repetition are the card's.
    const paid = activate.find((p) => p.activateCost);
    if (paid) out.activateCost = paid.activateCost;
    if (activate.some((p) => p.activateEachTurn)) out.activateEachTurn = true;
  }
  const react = all("react");
  if (react.length) out.react = (g, self, event) => react.forEach((p) => p.react!(g, self, event));
  const gameStart = all("gameStart");
  if (gameStart.length) out.gameStart = (g, side, card) => gameStart.forEach((p) => p.gameStart!(g, side, card));
  const drawn = all("drawn");
  if (drawn.length) out.drawn = (g, side, entry) => drawn.forEach((p) => p.drawn!(g, side, entry));
  const gameEnd = all("gameEnd");
  if (gameEnd.length) out.gameEnd = (g, self) => gameEnd.forEach((p) => p.gameEnd!(g, self));
  const playSelf = all("playSelf");
  if (playSelf.length) out.playSelf = (g, side, zone, card) => playSelf.every((p) => p.playSelf!(g, side, zone, card));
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
  const zoneBonus = all("zoneBonus");
  if (zoneBonus.length) out.zoneBonus = (g, self, add) => zoneBonus.forEach((p) => p.zoneBonus!(g, self, add));
  const handCost = all("handCost");
  if (handCost.length) out.handCost = (g, side, card) => handCost.reduce((sum, p) => sum + p.handCost!(g, side, card), 0);
  const hides = all("hides");
  if (hides.length) out.hides = (g, self, unit) => hides.some((p) => p.hides!(g, self, unit));
  const zoneScale = all("zoneScale");
  if (zoneScale.length) out.zoneScale = (g, self, scale) => zoneScale.forEach((p) => p.zoneScale!(g, self, scale));
  const handReact = all("handReact");
  if (handReact.length) out.handReact = (g, side, entry, event) => handReact.forEach((p) => p.handReact!(g, side, entry, event));
  const handEndTurn = all("handEndTurn");
  if (handEndTurn.length) out.handEndTurn = (g, side, entry) => handEndTurn.forEach((p) => p.handEndTurn!(g, side, entry));
  const forfeit = parts.find((p) => p.forfeit)?.forfeit;
  if (forfeit) out.forfeit = forfeit;
  if (parts.some((p) => p.wrapsDistricts)) out.wrapsDistricts = true;
  if (parts.some((p) => p.nullifies)) out.nullifies = parts.some((p) => p.nullifies === "all") ? "all" : "foes";
  if (parts.some((p) => p.fixed)) out.fixed = true;
  if (parts.some((p) => p.enterFull)) out.enterFull = true;
  if (parts.some((p) => p.doublesOngoing)) out.doublesOngoing = true;
  const rule = parts.find((p) => p.rule)?.rule;
  if (rule) out.rule = rule;
  if (parts.some((p) => p.negative)) out.negative = true;
  if (parts.some((p) => p.invertsTotals)) out.invertsTotals = true;
  if (parts.some((p) => p.deckSave)) out.deckSave = true;
  const drawFrom = parts.map((p) => p.drawFrom).filter((d): d is number => d !== undefined);
  if (drawFrom.length) out.drawFrom = Math.max(...drawFrom);
  const copies = parts.map((p) => p.copiesGameEnd).filter((c) => c !== undefined);
  if (copies.length) out.copiesGameEnd = copies.includes("all") ? "all" : "you";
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
    const later: ZoneEffect[] = [];
    for (const spec of list) {
      if (spec.template === "none") continue;
      if (spec.after) {
        later.push(buildSpec(spec));
        continue;
      }
      if (spec.template === ZONE_OWN_EFFECT) {
        const own = base[code];
        if (!own) continue;
        const when = ZONE_CARD_PROPOSALS[code]?.when;
        parts.push(list.length > 1 && when && !own.moment ? { ...own, moment: when } : own);
        continue;
      }
      parts.push(buildSpec(spec));
    }
    if (parts.length === 0) delete out[code];
    else out[code] = mergeZoneEffects(parts);
    if (later.length > 0 && out[code]?.objective) {
      // Once the objective is done the card uses `CODE+obj`: its effects with the later ones.
      const done = `${code}+obj`;
      const arrive = mergeZoneEffects(later).arrive;
      const objective = out[code].objective!;
      const withReward: ZoneEffect["objective"] = {
        done: objective.done,
        reward: (g, side, card, unit) => {
          objective.reward(g, side, card, unit);
          if (!unit || unit.effect !== code) return;
          unit.effect = done;
          arrive?.(g, unit);
        },
      };
      out[code] = { ...out[code], objective: withReward };
      out[done] = { ...mergeZoneEffects([...parts, ...later]), objective: withReward };
    }
    // Franklin Richards: the same effect with every number one higher, for the card that gets it.
    const plus = list.filter((spec) => spec.template !== "none" && spec.template !== ZONE_OWN_EFFECT && !spec.after);
    if (plus.length === list.length && plus.length > 0) {
      out[`${code}+1`] = mergeZoneEffects(
        plus.map((spec) => buildSpec(spec, Object.fromEntries(Object.entries(spec.params).map(([k, v]) => [k, typeof v === "number" ? v + 1 : v])))),
      );
    }
  }
  return out;
}
