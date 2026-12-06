// Modalità a zone (docs/ZONES.md), phase 0: three districts of Nuova Megara, a deck of twelve
// characters, six turns with as much Carica as the turn number, secret and simultaneous plays,
// four places per side in each district. Each card has a Costo, a Presenza and (from Gamma up)
// an effect of its own, written in zones-effects-*.ts and keyed by the card code. After the
// sixth turn the side with more Presenza in two districts out of three wins.
// Pure: the effects get the game and act through the helpers below.

import { otherSide, SIDES } from "./match.ts";
import { shuffle, type Rng } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";

/** The numbers of the mode (balance.ts `zones`). */
export type ZoneRules = {
  turns: number;
  zones: number;
  /** Places per side in each district. */
  slots: number;
  deckSize: number;
  startingHand: number;
  handLimit: number;
  /** +perAbility Presenza for every ability the district's threat requires at `min` or more, at most `max`. */
  affinity: { min: number; perAbility: number; max: number };
};

/** A character as this mode sees it: the catalog card plus its Costo and Presenza. */
export type ZoneCard = {
  code: string;
  faction: string;
  rarityRank: number;
  stats: Record<string, number>;
  cost: number;
  presence: number;
};

/** A card or a token on the board. */
export type ZoneUnit = {
  uid: number;
  side: Side;
  zone: number;
  /** The character's card code; null for a token. */
  code: string | null;
  /** Tokens: their name (Agente, Scheggia…). Cards: their code. */
  name: string;
  faction: string | null;
  /** Family with the highest sum of its abilities; null for a token. */
  family: string | null;
  /** Counts as a card of every family (Normal). */
  allFamilies: boolean;
  rarityRank: number;
  stats: Record<string, number> | null;
  cost: number;
  /** The Presenza written on the card (a copy may change it). */
  base: number;
  /** What effects added or took away for good. */
  bonus: number;
  /** The card code whose effect this unit uses; null: none (Delta, token, lost). */
  effect: string | null;
  silenced: boolean;
  /** Turn it arrived in. */
  turn: number;
  /** Reveal order over the whole match. */
  order: number;
  /** Per-effect memory (a once-only effect used, a running count…). */
  memo: Record<string, number>;
};

export type ZoneHandCard = {
  hid: number;
  card: ZoneCard;
  /** Lasting change of its Costo (Contromano). */
  costDelta: number;
  /** Presenza it brings back into play (Vera Kross). */
  bonus: number;
};

/** A temporary or lasting rule left by an effect that has already acted. */
export type ZoneMark =
  | { kind: "charge"; side: Side; turn: number; delta: number }
  | { kind: "cost"; side: Side; turn: number; delta: number; hid?: number }
  | { kind: "no_play"; side: Side | null; zone: number; turn: number | null; maxCost?: number }
  | { kind: "silence_next"; side: Side; zone: number; turn: number | null; count: number | null; arriveOnly?: boolean }
  | { kind: "next_boost"; side: Side; zone: number | null; delta: number }
  /** `side` sees every card the other side draws (Brusio). */
  | { kind: "watch_draws"; side: Side };

/**
 * Something a side has seen thanks to an effect, kept for the player's screen (the bots do not
 * use it). `source`: the card whose effect showed it.
 */
export type ZoneIntel =
  /** Cards of the other side's hand (`all`: the whole hand). */
  | { kind: "hand"; turn: number; source: string; codes: string[]; all?: boolean }
  /** The Costo of every card in the other side's hand. */
  | { kind: "hand_costs"; turn: number; source: string; costs: number[] }
  /** The top cards of a deck (`own`: the seer's own deck). */
  | { kind: "deck"; turn: number; source: string; codes: string[]; own: boolean }
  /** A card the other side drew. */
  | { kind: "draw"; turn: number; source: string; codes: string[] }
  /** The threat of a district not revealed yet. */
  | { kind: "threat"; turn: number; source: string; zone: number };

export type ZoneSideState = {
  deck: ZoneCard[];
  hand: ZoneHandCard[];
  eliminated: ZoneUnit[];
  /** Carica of the turn being played. */
  charge: number;
  /** The last card of this side whose arrival effect ran (Multitude copies it). */
  lastArrivalEffect: string | null;
};

export type ZoneDistrict = { threat: Threat; revealed: boolean; silenced: boolean };

export type ZoneState = {
  rules: ZoneRules;
  turn: number;
  districts: ZoneDistrict[];
  /** Threats Millenario may choose from. */
  spareThreats: Threat[];
  units: ZoneUnit[];
  sides: Record<Side, ZoneSideState>;
  marks: ZoneMark[];
  families: AbilityFamilies;
  nextUid: number;
  nextOrder: number;
  log: ZoneLogEntry[];
  /** What each side has seen thanks to the effects (ZoneIntel). */
  seen: Record<Side, ZoneIntel[]>;
};

/** A line of the match's log; `uid`: the unit it is about, to cover it for whoever cannot see it. */
export type ZoneLogEntry = { turn: number; text: string; uid?: number };

export type ZoneEvent =
  /** A card was revealed into a district (before its arrival effect). */
  | { type: "arrived"; unit: ZoneUnit }
  /** A card's arrival effect ran. */
  | { type: "arrive_effect"; unit: ZoneUnit }
  | { type: "eliminated"; unit: ZoneUnit; zone: number; by: Side | null }
  | { type: "moved"; unit: ZoneUnit; from: number; to: number; by: Side | null }
  /** A unit left its district: moved, eliminated or back in hand. */
  | { type: "left"; unit: ZoneUnit; from: number }
  | { type: "returned"; unit: ZoneUnit }
  /** A unit lost Presenza for good because of `source`. */
  | { type: "lost"; unit: ZoneUnit; amount: number; source: ZoneUnit | null };

export type ZoneGuardAction = "eliminate" | "move";

/** The behaviour of one card's effect. Every hook is optional. */
export type ZoneEffect = {
  arrive?: (g: ZoneGame, self: ZoneUnit) => void;
  /** Lasting contributions, recomputed every time: `add(target, delta)`. Read base presences only. */
  ongoing?: (g: ZoneGame, self: ZoneUnit, add: (target: ZoneUnit, delta: number) => void) => void;
  endTurn?: (g: ZoneGame, self: ZoneUnit) => void;
  react?: (g: ZoneGame, self: ZoneUnit, event: ZoneEvent) => void;
  /** A Presenza loss of `target` caused by `by`: returns the loss that happens instead. */
  guardLoss?: (g: ZoneGame, self: ZoneUnit, target: ZoneUnit, delta: number, by: Side | null) => number;
  /** True: `target` cannot be eliminated/moved by `by`. */
  guard?: (g: ZoneGame, self: ZoneUnit, action: ZoneGuardAction, target: ZoneUnit, by: Side | null) => boolean;
  /** True: side `by` cannot move cards into `zone`. */
  guardInto?: (g: ZoneGame, self: ZoneUnit, zone: number, by: Side | null) => boolean;
  /** A rule on playing `card` into `zone` for `side`. */
  playRule?: (g: ZoneGame, self: ZoneUnit, side: Side, zone: number, card: ZoneCard) => { blocked?: boolean; costDelta?: number } | null;
  /** Who takes a tied district (null: nobody's rule). */
  tieBreak?: (g: ZoneGame, self: ZoneUnit, zone: number) => Side | null;
  /** True: the other side sees `unit` face down (Caligine, P311). */
  hides?: (g: ZoneGame, self: ZoneUnit, unit: ZoneUnit) => boolean;
  /** Its Presenza never changes (Pressa). */
  fixed?: boolean;
  /** It may be played into a full district (Lattice). */
  enterFull?: boolean;
  /** The ongoing contributions of the owner's other cards in its district count double (Interregno). */
  doublesOngoing?: boolean;
  /** No opposing card in its district has more than this Presenza (Galaverna). */
  capOpponents?: number;
};

export type ZoneEffects = Record<string, ZoneEffect>;

/**
 * A side's own choices inside the effects (a person playing): given the options, returns the one
 * picked, or null for none (only when `mustPick` is false). Without one the engine picks the
 * best for the card's owner (zones-ai.ts bestOption).
 */
export type ZoneDecider = (g: ZoneGame, request: ZoneChoiceRequest) => unknown;

/** A choice an effect asks: the options, and how each changes a copy of the game (for its preview). */
export type ZoneChoiceRequest = {
  side: Side;
  options: unknown[];
  mustPick: boolean;
  apply?: (copy: ZoneGame, option: unknown) => void;
  /** Labels the board cannot show (a card of a hand or of a deck). */
  labels?: ZoneOptionLabel[];
};

/** What an option is about when it changes nothing on the board. */
export type ZoneOptionLabel = { kind: "hand_card"; code: string; side: Side } | { kind: "deck_bottom"; code: string } | { kind: "keep" };

/**
 * The game: plain state (cloned by the bots) plus the effects and the generator. `decide`: the
 * sides whose choices a person makes; `acting`: the unit whose effect is running. Neither is
 * copied by cloneZoneGame, so the bots' tries on copies always pick for themselves.
 */
export type ZoneGame = { s: ZoneState; fx: ZoneEffects; rng: Rng; decide?: Partial<Record<Side, ZoneDecider>>; acting?: ZoneUnit | null };

export type ZonePlay = { hid: number; zone: number };

export const ZONE_FAMILY_ORDER = ["body", "mind", "power", "craft"] as const;

// ---------------------------------------------------------------------------
// Setup and turns
// ---------------------------------------------------------------------------

export function familyOfStats(stats: Record<string, number>, families: AbilityFamilies): string | null {
  const sums: Record<string, number> = {};
  for (const [ability, value] of Object.entries(stats)) {
    const family = families[ability];
    if (family) sums[family] = (sums[family] ?? 0) + value;
  }
  let best: string | null = null;
  for (const family of ZONE_FAMILY_ORDER) {
    if (sums[family] !== undefined && (best === null || sums[family] > sums[best])) best = family;
  }
  return best;
}

export function createZoneGame(input: {
  rules: ZoneRules;
  threats: Threat[];
  spareThreats?: Threat[];
  decks: Record<Side, ZoneCard[]>;
  families: AbilityFamilies;
  effects: ZoneEffects;
  rng: Rng;
}): ZoneGame {
  const { rules, threats, decks, rng } = input;
  if (threats.length !== rules.zones) throw new Error(`A zone match needs ${rules.zones} threats`);
  for (const side of SIDES) {
    if (decks[side].length !== rules.deckSize) throw new Error(`Deck ${side}: ${rules.deckSize} cards needed`);
    if (new Set(decks[side].map((card) => card.code)).size !== decks[side].length) throw new Error(`Deck ${side}: repeated character`);
  }
  const side = (deck: ZoneCard[]): ZoneSideState => ({ deck: shuffle(rng, deck), hand: [], eliminated: [], charge: 0, lastArrivalEffect: null });
  const s: ZoneState = {
    rules,
    turn: 0,
    districts: threats.map((threat) => ({ threat, revealed: false, silenced: false })),
    spareThreats: input.spareThreats ?? [],
    units: [],
    sides: { a: side(decks.a), b: side(decks.b) },
    marks: [],
    families: input.families,
    nextUid: 1,
    nextOrder: 1,
    log: [],
    seen: { a: [], b: [] },
  };
  const g: ZoneGame = { s, fx: input.effects, rng };
  for (const sd of SIDES) for (let i = 0; i < rules.startingHand; i++) drawCard(g, sd);
  return g;
}

export function cloneZoneGame(g: ZoneGame, rng: Rng): ZoneGame {
  return { s: structuredClone(g.s), fx: g.fx, rng };
}

/** Draws the top card of the side's deck, if there is room in the hand. */
export function drawCard(g: ZoneGame, side: Side): ZoneHandCard | null {
  const st = g.s.sides[side];
  if (st.deck.length === 0 || st.hand.length >= g.s.rules.handLimit) return null;
  const card = st.deck.shift()!;
  const entry = addToHand(g, side, card);
  for (const m of g.s.marks) {
    if (m.kind === "watch_draws" && m.side !== side && entry) see(g, m.side, { kind: "draw", turn: g.s.turn, source: "P328", codes: [card.code] });
  }
  return entry;
}

export function addToHand(g: ZoneGame, side: Side, card: ZoneCard, costDelta = 0, bonus = 0): ZoneHandCard | null {
  const st = g.s.sides[side];
  if (st.hand.length >= g.s.rules.handLimit) return null;
  const entry: ZoneHandCard = { hid: g.s.nextUid++, card, costDelta, bonus };
  st.hand.push(entry);
  return entry;
}

export function isZoneGameOver(g: ZoneGame): boolean {
  return g.s.turn >= g.s.rules.turns;
}

/** Starts the next turn: reveals a threat (turns 1-3), each side draws, Carica = turn + marks. */
export function startZoneTurn(g: ZoneGame): void {
  const s = g.s;
  if (isZoneGameOver(g)) throw new Error("The match is over");
  s.turn += 1;
  if (s.turn <= s.districts.length) s.districts[s.turn - 1].revealed = true;
  for (const side of SIDES) {
    drawCard(g, side);
    const extra = s.marks
      .filter((m): m is Extract<ZoneMark, { kind: "charge" }> => m.kind === "charge" && m.side === side && m.turn === s.turn)
      .reduce((sum, m) => sum + m.delta, 0);
    s.sides[side].charge = Math.max(0, s.turn + extra);
  }
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export function unitsIn(g: ZoneGame, zone: number, side?: Side): ZoneUnit[] {
  return g.s.units.filter((u) => u.zone === zone && (side === undefined || u.side === side));
}

export function unitsOf(g: ZoneGame, side: Side): ZoneUnit[] {
  return g.s.units.filter((u) => u.side === side);
}

export function isInPlay(g: ZoneGame, unit: ZoneUnit): boolean {
  return g.s.units.includes(unit);
}

/** Whether the unit's effect acts: in play (or `evenIfGone`), not silenced, its district not silenced. */
export function isActive(g: ZoneGame, unit: ZoneUnit): boolean {
  return !!unit.effect && !unit.silenced && !g.s.districts[unit.zone].silenced && !!g.fx[unit.effect];
}

export function effectOf(g: ZoneGame, unit: ZoneUnit): ZoneEffect | null {
  return isActive(g, unit) ? g.fx[unit.effect!] : null;
}

function activeEffects(g: ZoneGame): [ZoneUnit, ZoneEffect][] {
  const out: [ZoneUnit, ZoneEffect][] = [];
  for (const u of g.s.units) {
    const e = effectOf(g, u);
    if (e) out.push([u, e]);
  }
  return out;
}

export function hasFamily(unit: ZoneUnit, family: string): boolean {
  return unit.allFamilies || unit.family === family;
}

export function threatRequires(g: ZoneGame, zone: number, ability: string): boolean {
  const d = g.s.districts[zone];
  return d.revealed && d.threat.abilities.includes(ability);
}

export function freeSlots(g: ZoneGame, zone: number, side: Side): number {
  return g.s.rules.slots - unitsIn(g, zone, side).length;
}

export function affinityOf(g: ZoneGame, unit: ZoneUnit): number {
  const d = g.s.districts[unit.zone];
  if (!d.revealed || !unit.stats) return 0;
  const { min, perAbility, max } = g.s.rules.affinity;
  const hits = d.threat.abilities.filter((a) => (unit.stats![a] ?? 0) >= min).length;
  return Math.min(max, hits * perAbility);
}

/** Presenza without the ongoing effects: written + lasting changes + affinity. */
export function basePresence(g: ZoneGame, unit: ZoneUnit): number {
  if (effectOf(g, unit)?.fixed) return unit.base;
  return unit.base + unit.bonus + affinityOf(g, unit);
}

export function baseTotal(g: ZoneGame, zone: number, side: Side): number {
  return unitsIn(g, zone, side).reduce((sum, u) => sum + Math.max(0, basePresence(g, u)), 0);
}

/** Whether `side` leads `zone` on base presences (the reading the ongoing effects use). */
export function leadsOnBase(g: ZoneGame, side: Side, zone: number): boolean {
  return baseTotal(g, zone, side) > baseTotal(g, zone, otherSide(side));
}

export type ZoneBoard = { presence: Map<number, number>; totals: Record<Side, number>[] };

/** Every unit's Presenza now, ongoing effects included. */
export function computeBoard(g: ZoneGame): ZoneBoard {
  const s = g.s;
  const effects = activeEffects(g);
  const contrib = new Map<number, number>();
  const doublers = effects.filter(([, e]) => e.doublesOngoing).map(([u]) => u);
  for (const [src, e] of effects) {
    if (!e.ongoing) continue;
    const factor = doublers.some((d) => d !== src && d.side === src.side && d.zone === src.zone) ? 2 : 1;
    e.ongoing(g, src, (target, delta) => {
      let d = delta * factor;
      if (d < 0) d = guardedLoss(g, target, d, src.side);
      contrib.set(target.uid, (contrib.get(target.uid) ?? 0) + d);
    });
  }
  const presence = new Map<number, number>();
  for (const u of s.units) {
    const fixed = effectOf(g, u)?.fixed;
    let p = fixed ? u.base : basePresence(g, u) + (contrib.get(u.uid) ?? 0);
    for (const [src, e] of effects) {
      if (e.capOpponents !== undefined && src.zone === u.zone && src.side !== u.side) p = Math.min(p, e.capOpponents);
    }
    presence.set(u.uid, Math.max(0, p));
  }
  const totals = s.districts.map((_, zone) => {
    const t: Record<Side, number> = { a: 0, b: 0 };
    for (const u of unitsIn(g, zone)) t[u.side] += presence.get(u.uid)!;
    return t;
  });
  return { presence, totals };
}

export function presenceOf(g: ZoneGame, unit: ZoneUnit): number {
  return computeBoard(g).presence.get(unit.uid) ?? 0;
}

export function zoneTotal(g: ZoneGame, zone: number, side: Side): number {
  return computeBoard(g).totals[zone][side];
}

/** Who holds each district now: more Presenza, or a tie rule; null: nobody. */
export function zoneLeaders(g: ZoneGame, board = computeBoard(g)): (Side | null)[] {
  return board.totals.map((t, zone) => {
    if (t.a > t.b) return "a";
    if (t.b > t.a) return "b";
    for (const [u, e] of activeEffects(g)) {
      if (u.zone === zone && e.tieBreak) {
        const winner = e.tieBreak(g, u, zone);
        if (winner) return winner;
      }
    }
    return null;
  });
}

export function zonesLed(g: ZoneGame, side: Side, board = computeBoard(g)): number {
  return zoneLeaders(g, board).filter((w) => w === side).length;
}

/** The unit with the most (or least) Presenza; ties: the one revealed first. */
export function strongest(g: ZoneGame, units: ZoneUnit[], least = false): ZoneUnit | null {
  if (units.length === 0) return null;
  const board = computeBoard(g);
  const sorted = [...units].sort((x, y) => {
    const d = board.presence.get(x.uid)! - board.presence.get(y.uid)!;
    return (least ? d : -d) || x.order - y.order;
  });
  return sorted[0];
}

// ---------------------------------------------------------------------------
// Actions the effects use
// ---------------------------------------------------------------------------

export function log(g: ZoneGame, text: string, uid?: number): void {
  g.s.log.push(uid === undefined ? { turn: g.s.turn, text } : { turn: g.s.turn, text, uid });
}

/** One item of `list` at random (the game's own RNG, so the server's replay picks the same); null if empty. */
export function atRandom<T>(g: ZoneGame, list: T[]): T | null {
  return list.length === 0 ? null : list[Math.floor(g.rng() * list.length)];
}

/** Keeps what `side` has just seen (ZoneIntel). */
export function see(g: ZoneGame, side: Side, intel: ZoneIntel): void {
  g.s.seen[side].push(intel);
}

/** Whether `viewer` sees `unit` face down (an effect of its owner hides it). Never once the match is over. */
export function isHiddenFrom(g: ZoneGame, unit: ZoneUnit, viewer: Side): boolean {
  if (unit.side === viewer || !isInPlay(g, unit)) return false;
  return activeEffects(g).some(([u, e]) => u.side === unit.side && !!e.hides?.(g, u, unit));
}

/** Runs `fn` as the effect of `unit` (so that a choice it asks knows its card). */
export function acting<T>(g: ZoneGame, unit: ZoneUnit, fn: () => T): T {
  const before = g.acting ?? null;
  g.acting = unit;
  try {
    return fn();
  } finally {
    g.acting = before;
  }
}

export function emit(g: ZoneGame, event: ZoneEvent, extra: ZoneUnit[] = []): void {
  const listeners = [...g.s.units, ...extra];
  for (const u of listeners) {
    if (event.type !== "eliminated" && event.type !== "left" && event.type !== "returned" && !isInPlay(g, u) && !extra.includes(u)) continue;
    const e = u.effect && !u.silenced && g.fx[u.effect];
    if (!e || !e.react) continue;
    if (isInPlay(g, u) && g.s.districts[u.zone].silenced) continue;
    const react = e.react;
    acting(g, u, () => react(g, u, event));
  }
}

function guardedLoss(g: ZoneGame, target: ZoneUnit, delta: number, by: Side | null): number {
  let d = delta;
  for (const [u, e] of activeEffects(g)) {
    if (d >= 0) break;
    if (e.guardLoss) d = e.guardLoss(g, u, target, d, by);
  }
  return d;
}

/** A lasting change of Presenza. Losses go through the protections. Returns the change made. */
export function changePresence(g: ZoneGame, target: ZoneUnit, delta: number, source: ZoneUnit | null): number {
  if (!isInPlay(g, target) || delta === 0) return 0;
  if (effectOf(g, target)?.fixed) return 0;
  const d = delta < 0 ? guardedLoss(g, target, delta, source ? source.side : null) : delta;
  if (d === 0) return 0;
  target.bonus += d;
  if (d < 0) emit(g, { type: "lost", unit: target, amount: -d, source });
  return d;
}

function guarded(g: ZoneGame, action: ZoneGuardAction, target: ZoneUnit, by: Side | null): boolean {
  return activeEffects(g).some(([u, e]) => e.guard?.(g, u, action, target, by));
}

function removeUnit(g: ZoneGame, unit: ZoneUnit): void {
  g.s.units = g.s.units.filter((u) => u !== unit);
}

/** Eliminates a unit unless something protects it. Returns whether it happened. */
export function eliminate(g: ZoneGame, target: ZoneUnit, by: Side | null): boolean {
  if (!isInPlay(g, target) || guarded(g, "eliminate", target, by)) return false;
  const zone = target.zone;
  const wasActive = isActive(g, target);
  removeUnit(g, target);
  if (target.code) g.s.sides[target.side].eliminated.push(target);
  log(g, `${target.name} eliminata`, target.uid);
  emit(g, { type: "left", unit: target, from: zone });
  emit(g, { type: "eliminated", unit: target, zone, by }, wasActive ? [target] : []);
  return true;
}

export function canMoveTo(g: ZoneGame, target: ZoneUnit, to: number, by: Side | null): boolean {
  if (!isInPlay(g, target) || to === target.zone || to < 0 || to >= g.s.districts.length) return false;
  if (freeSlots(g, to, target.side) <= 0) return false;
  if (guarded(g, "move", target, by)) return false;
  if (by !== null && activeEffects(g).some(([u, e]) => e.guardInto?.(g, u, to, by))) return false;
  return true;
}

/** Moves a unit to another district with room. Returns whether it happened. */
export function moveUnit(g: ZoneGame, target: ZoneUnit, to: number, by: Side | null): boolean {
  if (!canMoveTo(g, target, to, by)) return false;
  const from = target.zone;
  target.zone = to;
  log(g, `${target.name} spostata nel quartiere ${to + 1}`, target.uid);
  emit(g, { type: "left", unit: target, from });
  emit(g, { type: "moved", unit: target, from, to, by });
  return true;
}

/** Back to its owner's hand (a token just leaves). */
export function returnToHand(g: ZoneGame, target: ZoneUnit, costDelta = 0, bonus = 0): boolean {
  if (!isInPlay(g, target)) return false;
  const card = cardOfUnit(target);
  if (card && g.s.sides[target.side].hand.length >= g.s.rules.handLimit) return false;
  const zone = target.zone;
  removeUnit(g, target);
  if (card) addToHand(g, target.side, card, costDelta, bonus);
  emit(g, { type: "left", unit: target, from: zone });
  emit(g, { type: "returned", unit: target });
  return true;
}

export function cardOfUnit(unit: ZoneUnit): ZoneCard | null {
  if (!unit.code || !unit.stats || !unit.faction) return null;
  return { code: unit.code, faction: unit.faction, rarityRank: unit.rarityRank, stats: unit.stats, cost: unit.cost, presence: unit.base };
}

export function makeUnit(g: ZoneGame, side: Side, zone: number, card: ZoneCard): ZoneUnit {
  return {
    uid: g.s.nextUid++,
    side,
    zone,
    code: card.code,
    name: card.code,
    faction: card.faction,
    family: familyOfStats(card.stats, g.s.families),
    allFamilies: false,
    rarityRank: card.rarityRank,
    stats: card.stats,
    cost: card.cost,
    base: card.presence,
    bonus: 0,
    effect: card.code in g.fx ? card.code : null,
    silenced: false,
    turn: g.s.turn,
    order: g.s.nextOrder++,
    memo: {},
  };
}

/** A token: no card, no effect, gone for good when it leaves. Returns null without room. */
export function addToken(g: ZoneGame, side: Side, zone: number, name: string, presence: number): ZoneUnit | null {
  if (freeSlots(g, zone, side) <= 0) return null;
  const unit: ZoneUnit = {
    uid: g.s.nextUid++, side, zone, code: null, name, faction: null, family: null, allFamilies: false,
    rarityRank: 0, stats: null, cost: 0, base: presence, bonus: 0, effect: null, silenced: false,
    turn: g.s.turn, order: g.s.nextOrder++, memo: {},
  };
  g.s.units.push(unit);
  log(g, `${name} (${presence}) nel quartiere ${zone + 1}`);
  return unit;
}

/** Puts a card into play outside a normal play (Refector, Favilla): no arrival effect. */
export function putIntoPlay(g: ZoneGame, side: Side, zone: number, card: ZoneCard, bonus = 0): ZoneUnit | null {
  if (freeSlots(g, zone, side) <= 0) return null;
  const unit = makeUnit(g, side, zone, card);
  unit.bonus = bonus;
  g.s.units.push(unit);
  return unit;
}

export function silence(g: ZoneGame, target: ZoneUnit): void {
  if (isInPlay(g, target)) target.silenced = true;
}

export function addMark(g: ZoneGame, mark: ZoneMark): void {
  g.s.marks.push(mark);
}

/** Runs another card's arrival effect as if `self` had it (Multitude). */
export function runArrivalOf(g: ZoneGame, code: string, self: ZoneUnit): void {
  g.fx[code]?.arrive?.(g, self);
}

// ---------------------------------------------------------------------------
// Playing
// ---------------------------------------------------------------------------

function playRules(g: ZoneGame, side: Side, zone: number, card: ZoneCard): { blocked: boolean; costDelta: number } {
  let blocked = false;
  let costDelta = 0;
  for (const [u, e] of activeEffects(g)) {
    const r = e.playRule?.(g, u, side, zone, card);
    if (r?.blocked) blocked = true;
    if (r?.costDelta) costDelta += r.costDelta;
  }
  for (const m of g.s.marks) {
    if (m.kind === "no_play" && m.zone === zone && (m.side === null || m.side === side) && (m.turn === null || m.turn === g.s.turn)) {
      if (m.maxCost === undefined || card.cost <= m.maxCost) blocked = true;
    }
  }
  return { blocked, costDelta };
}

/** What `hid` costs played into `zone` now; null: it cannot go there. */
export function zonePlayCost(g: ZoneGame, side: Side, hid: number, zone: number): number | null {
  const entry = g.s.sides[side].hand.find((h) => h.hid === hid);
  if (!entry || zone < 0 || zone >= g.s.districts.length) return null;
  const rule = playRules(g, side, zone, entry.card);
  if (rule.blocked) return null;
  let cost = entry.card.cost + entry.costDelta + rule.costDelta;
  for (const m of g.s.marks) {
    if (m.kind === "cost" && m.side === side && m.turn === g.s.turn && (m.hid === undefined || m.hid === hid)) cost += m.delta;
  }
  return Math.max(0, cost);
}

function entersFull(g: ZoneGame, card: ZoneCard): boolean {
  return !!g.fx[card.code]?.enterFull;
}

/** Checks a side's plays for this turn; throws on an illegal one. */
export function validateZonePlays(g: ZoneGame, side: Side, plays: ZonePlay[]): void {
  const seen = new Set<number>();
  const used: number[] = g.s.districts.map((_, z) => unitsIn(g, z, side).length);
  let spent = 0;
  for (const play of plays) {
    if (seen.has(play.hid)) throw new Error("A card played twice");
    seen.add(play.hid);
    const cost = zonePlayCost(g, side, play.hid, play.zone);
    if (cost === null) throw new Error("That card cannot go there");
    spent += cost;
    const card = g.s.sides[side].hand.find((h) => h.hid === play.hid)!.card;
    if (used[play.zone] >= g.s.rules.slots && !entersFull(g, card)) throw new Error("No room in that district");
    used[play.zone] += 1;
  }
  if (spent > g.s.sides[side].charge) throw new Error("Not enough Carica");
}

/** Which side reveals first: the one leading more districts; a tie is drawn. */
export function revealOrder(g: ZoneGame): Side[] {
  const a = zonesLed(g, "a");
  const b = zonesLed(g, "b");
  const first: Side = a > b ? "a" : b > a ? "b" : g.rng() < 0.5 ? "a" : "b";
  return [first, otherSide(first)];
}

function consumeSilenceMarks(g: ZoneGame, unit: ZoneUnit): { silenced: boolean; arriveBlocked: boolean } {
  let silenced = false;
  let arriveBlocked = false;
  for (const m of g.s.marks) {
    if (m.kind !== "silence_next" || m.side !== unit.side || m.zone !== unit.zone) continue;
    if (m.turn !== null && m.turn !== g.s.turn) continue;
    if (m.count !== null && m.count <= 0) continue;
    if (m.arriveOnly) arriveBlocked = true;
    else silenced = true;
    if (m.count !== null) m.count -= 1;
  }
  return { silenced, arriveBlocked };
}

function consumeBoosts(g: ZoneGame, unit: ZoneUnit): void {
  for (const m of g.s.marks) {
    if (m.kind !== "next_boost" || m.side !== unit.side || m.delta === 0) continue;
    if (m.zone !== null && m.zone !== unit.zone) continue;
    unit.bonus += m.delta;
    m.delta = 0;
  }
}

/** Reveals one play; returns the unit, or null if the card could not enter and stayed in hand. */
export function revealPlay(g: ZoneGame, side: Side, play: ZonePlay): ZoneUnit | null {
  const st = g.s.sides[side];
  const entry = st.hand.find((h) => h.hid === play.hid);
  if (!entry) return null;
  const blocked = playRules(g, side, play.zone, entry.card).blocked;
  if (blocked || (freeSlots(g, play.zone, side) <= 0 && !entersFull(g, entry.card))) return null;
  st.hand = st.hand.filter((h) => h !== entry);
  const unit = makeUnit(g, side, play.zone, entry.card);
  unit.bonus = entry.bonus;
  g.s.units.push(unit);
  log(g, `${side}: ${unit.name} nel quartiere ${play.zone + 1}`, unit.uid);
  const marks = consumeSilenceMarks(g, unit);
  if (marks.silenced) unit.silenced = true;
  consumeBoosts(g, unit);
  emit(g, { type: "arrived", unit });
  const e = effectOf(g, unit);
  if (e?.arrive && !marks.arriveBlocked && isInPlay(g, unit)) {
    const arrive = e.arrive;
    acting(g, unit, () => arrive(g, unit));
    st.lastArrivalEffect = unit.effect;
    emit(g, { type: "arrive_effect", unit });
  }
  return unit;
}

/** Plays a whole turn: both sides' plays revealed, then the end-of-turn effects. */
export function resolveZoneTurn(g: ZoneGame, plays: Record<Side, ZonePlay[]>): void {
  for (const side of SIDES) validateZonePlays(g, side, plays[side]);
  for (const side of revealOrder(g)) for (const play of plays[side]) revealPlay(g, side, play);
  const ordered = [...g.s.units].sort((x, y) => x.order - y.order);
  for (const u of ordered) {
    if (!isInPlay(g, u)) continue;
    const endTurn = effectOf(g, u)?.endTurn;
    if (endTurn) acting(g, u, () => endTurn(g, u));
  }
  g.s.marks = g.s.marks.filter((m) => !("turn" in m) || m.turn === null || m.turn > g.s.turn);
}

export type ZoneResult = { leaders: (Side | null)[]; totals: Record<Side, number>[]; winner: Side | null };

export function zoneResult(g: ZoneGame): ZoneResult {
  const board = computeBoard(g);
  const leaders = zoneLeaders(g, board);
  const a = leaders.filter((w) => w === "a").length;
  const b = leaders.filter((w) => w === "b").length;
  const need = Math.floor(g.s.districts.length / 2) + 1;
  let winner: Side | null = a >= need ? "a" : b >= need ? "b" : null;
  if (!winner) {
    const sum = (side: Side) => board.totals.reduce((acc, t) => acc + t[side], 0);
    winner = sum("a") > sum("b") ? "a" : sum("b") > sum("a") ? "b" : null;
  }
  return { leaders, totals: board.totals, winner };
}
