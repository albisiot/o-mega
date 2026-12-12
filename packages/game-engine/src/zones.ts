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
  /** The most turns an effect may stretch the match to (extendZoneMatch); missing: `turns`. */
  maxTurns?: number;
};

/** A character as this mode sees it: the catalog card plus its Costo and Presenza. */
export type ZoneCard = {
  code: string;
  faction: string;
  rarityRank: number;
  stats: Record<string, number>;
  cost: number;
  presence: number;
  /** Talos: it looks like this card, but at the end of the match it shows `presence` (its own). */
  disguise?: { code: string; presence: number };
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

/**
 * A mark on a card in a hand, left by the unit `source` on `turn`. «poison»: −`amount` Presenza at
 * every end of turn while in the hand (Death Dealer); «doom»: discarded at the end of a later turn
 * if still in the hand (Hardball); «brand»: when played, its unit keeps `memo.brandedBy` (Brand).
 */
export type ZoneHandMark = { kind: "poison" | "doom" | "brand" | "double"; source: number; amount: number; turn: number };

export type ZoneHandCard = {
  hid: number;
  card: ZoneCard;
  /** Lasting change of its Costo (Contromano). */
  costDelta: number;
  /** Presenza it brings back into play (Vera Kross). */
  bonus: number;
  /** The turn it was drawn in (missing: it came another way); its unit keeps it in `memo.drawnTurn`. */
  drawnTurn?: number;
  /** Marks another card left on it (ZoneHandMark). */
  marks?: ZoneHandMark[];
};

/** A temporary or lasting rule left by an effect that has already acted. */
export type ZoneMark =
  | { kind: "charge"; side: Side; turn: number; delta: number }
  | { kind: "cost"; side: Side; turn: number; delta: number; hid?: number }
  | { kind: "no_play"; side: Side | null; zone: number; turn: number | null; maxCost?: number }
  | { kind: "silence_next"; side: Side; zone: number; turn: number | null; count: number | null; arriveOnly?: boolean }
  | { kind: "next_boost"; side: Side; zone: number | null; delta: number }
  /** `side` sees every card the other side draws (Brusio). */
  | { kind: "watch_draws"; side: Side }
  /** `side` reveals first on `turn` (null: every turn), whoever leads. */
  | { kind: "reveal_first"; side: Side; turn: number | null }
  /**
   * The next card(s) `side` plays (in `zone`, null: anywhere): `count` of them (null: every one), on
   * `turn` only (null: from now on). «zero»: Presenza written 0; «boost»: `delta` more; «free»: it
   * ignores the play rules (closed districts, its own limits); «eliminate»
   * or «bounce» (back to the hand, a 0 token in its place): after its arrival. `source`: the unit
   * that left it, which it never hits.
   */
  | { kind: "next_card"; side: Side; zone: number | null; turn: number | null; count: number | null; what: "zero" | "boost" | "eliminate" | "bounce" | "free" | "numbers"; delta: number; source: number }
  /** `side`'s next activation (not of `source`) acts twice. */
  | { kind: "double_activation"; side: Side; source: number }
  /** On `turn`, `side`'s plays are chosen at random by the game (Purple Man). */
  | { kind: "autoplay"; side: Side; turn: number }
  /** On `turn`, `side`'s first card must go elsewhere than `zone`, if it can (Ben Reilly). */
  | { kind: "first_elsewhere"; side: Side; zone: number; turn: number };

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
  /** Cards discarded from the hand or the deck, oldest first. */
  discarded: ZoneCard[];
  /** Cards and units out of the match for good (no effect brings them back). */
  exiled: ZoneCard[];
  /** Carica of the turn being played. */
  charge: number;
  /** Carica spent on this turn's plays (set when the turn is revealed). */
  spent: number;
  /** Lasting change of the Carica of every turn from now on. */
  chargeBonus: number;
  /** Codes of the cards whose objective is done (each once per match). */
  objectives: string[];
  /** The last card of this side whose arrival effect ran (Multitude copies it). */
  lastArrivalEffect: string | null;
  /** Keys of the once-per-match effects of cards out of play already used («la prima volta che la peschi»). */
  once?: string[];
  /** Running counts of the match: «drawn» (cards drawn after the starting hand), «returned» (cards back in the hand from play). */
  counts?: Record<string, number>;
};

/** `destroyed`: nobody plays or moves there any more and nobody leads it (destroyZone). */
export type ZoneDistrict = { threat: Threat; revealed: boolean; silenced: boolean; destroyed?: boolean };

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
  /** Cards outside the decks that effects may create («una carta a caso»): drawn by the server. */
  pool: ZoneCard[];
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
  /** A unit went back to its owner's hand (`hid`: its card there, missing for a token). */
  | { type: "returned"; unit: ZoneUnit; hid?: number }
  /** A unit lost Presenza for good because of `source`. */
  | { type: "lost"; unit: ZoneUnit; amount: number; source: ZoneUnit | null }
  /** A unit gained Presenza for good because of `source` (not the «Sempre» contributions). */
  | { type: "gained"; unit: ZoneUnit; amount: number; source: ZoneUnit | null }
  /** A card left `side`'s hand or deck for the discard pile. */
  | { type: "discarded"; side: Side; card: ZoneCard; from: "hand" | "deck"; by: Side | null }
  /** A unit left the match for good (no «eliminated» event: it was not eliminated). */
  | { type: "exiled"; unit: ZoneUnit; zone: number; by: Side | null }
  /** A unit went over to the other side, in the same district. */
  | { type: "side_changed"; unit: ZoneUnit; from: Side; by: Side | null }
  /** A unit became another card (`from`: its code before, null for a token). */
  | { type: "transformed"; unit: ZoneUnit; from: string | null }
  /** A unit's ability was activated by its owner. */
  | { type: "activated"; unit: ZoneUnit }
  /** `side`'s deck was shuffled (shuffleZoneDeck). */
  | { type: "shuffled"; side: Side }
  /** A card entered `side`'s hand another way than drawn from the deck (created, returned, taken back…). */
  | { type: "hand_added"; side: Side; card: ZoneCard }
  /** A unit lost its effect (it was not silenced before). */
  | { type: "silenced"; unit: ZoneUnit; by: Side | null }
  /** `side` drew a card; `start`: the draw at the start of the turn. */
  | { type: "drawn"; side: Side; card: ZoneCard; start?: boolean };

/** What a protection may stop: «eliminate» also covers the exile, «control» the change of side. */
export type ZoneGuardAction = "eliminate" | "move" | "control";

/** The behaviour of one card's effect. Every hook is optional. */
export type ZoneEffect = {
  /** When it acts, for an effect built in the EDITOR (zones-templates.ts); the engine's own say it in zones-cards.ts. */
  moment?: string;
  arrive?: (g: ZoneGame, self: ZoneUnit) => void;
  /** Lasting contributions, recomputed every time: `add(target, delta)`. Read base presences only. */
  ongoing?: (g: ZoneGame, self: ZoneUnit, add: (target: ZoneUnit, delta: number) => void) => void;
  endTurn?: (g: ZoneGame, self: ZoneUnit) => void;
  /** At the start of every turn after its arrival, once the cards are drawn and the Carica set. */
  startTurn?: (g: ZoneGame, self: ZoneUnit) => void;
  /**
   * «All'attivazione»: its owner may use it once per match, from the turn after its arrival; it
   * costs no Carica and resolves when its side reveals, before that side's plays.
   */
  activate?: (g: ZoneGame, self: ZoneUnit) => void;
  /** When the activation may be used (besides the rules above); default: always. */
  canActivate?: (g: ZoneGame, self: ZoneUnit) => boolean;
  /** The Carica the activation costs (spent with the turn's plays); missing: free. */
  activateCost?: number;
  /** The activation may be used again in every later turn, once a turn (else once per match). */
  activateEachTurn?: boolean;
  react?: (g: ZoneGame, self: ZoneUnit, event: ZoneEvent) => void;
  /** «Inizio partita»: for each card of the decks, before the first hand is drawn. */
  gameStart?: (g: ZoneGame, side: Side, card: ZoneCard) => void;
  /** «Alla pesca»: when this card itself is drawn (`entry`: it, already in the hand). */
  drawn?: (g: ZoneGame, side: Side, entry: ZoneHandCard) => void;
  /** «Fine partita»: once, at the end of the last turn, while it is in play (after the objectives). */
  gameEnd?: (g: ZoneGame, self: ZoneUnit) => void;
  /** «In mano»: where and when this card itself may be played (false: not into `zone` now). */
  playSelf?: (g: ZoneGame, side: Side, zone: number, card: ZoneCard) => boolean;
  /** «Allo scarto»: when this card itself is discarded from its owner's hand or deck. */
  discarded?: (g: ZoneGame, side: Side, card: ZoneCard, from: "hand" | "deck") => void;
  /**
   * «Obiettivo»: checked at the end of every turn while the card is in its owner's hand or in play;
   * the first time `done` is true, `reward` runs (once per match).
   */
  objective?: {
    done: (g: ZoneGame, side: Side, card: ZoneCard, unit: ZoneUnit | null) => boolean;
    reward: (g: ZoneGame, side: Side, card: ZoneCard, unit: ZoneUnit | null) => void;
  };
  /** A Presenza loss of `target` caused by `by`: returns the loss that happens instead. */
  guardLoss?: (g: ZoneGame, self: ZoneUnit, target: ZoneUnit, delta: number, by: Side | null) => number;
  /** True: `target` cannot be eliminated/moved by `by`. */
  guard?: (g: ZoneGame, self: ZoneUnit, action: ZoneGuardAction, target: ZoneUnit, by: Side | null) => boolean;
  /** True: side `by` cannot move cards into `zone`. */
  guardInto?: (g: ZoneGame, self: ZoneUnit, zone: number, by: Side | null) => boolean;
  /** A rule on playing `card` into `zone` for `side`. */
  playRule?: (g: ZoneGame, self: ZoneUnit, side: Side, zone: number, card: ZoneCard) => { blocked?: boolean; costDelta?: number } | null;
  /**
   * Lasting changes of a district's total for a side, not of any card («il quartiere vicino ha
   * +4»), recomputed every time: `add(zone, side, delta)`. Read base presences only.
   */
  zoneBonus?: (g: ZoneGame, self: ZoneUnit, add: (zone: number, side: Side, delta: number) => void) => void;
  /** A district's total multiplied (Arno Stark: ×2 the opposing total here). Applied after zoneBonus. */
  zoneScale?: (g: ZoneGame, self: ZoneUnit, scale: (zone: number, side: Side, factor: number) => void) => void;
  /** Its district can't be won by its own side («self», The Maker) or by the other one («foe»): nobody leads it instead. */
  forfeit?: "self" | "foe";
  /** While in play, the first and the last district are next to each other (Gwenpool). */
  wrapsDistricts?: boolean;
  /** «In mano», at the end of every turn it stays in its owner's hand (Toxin, Husk). */
  handEndTurn?: (g: ZoneGame, side: Side, entry: ZoneHandCard) => void;
  /**
   * A rule for everybody while it is in play: «convert» the first card that would be eliminated each
   * turn changes side instead (Anti-Venom); «failed_side» a card that can't change side is eliminated
   * (Daniel Whitehall); «halves» every doubling halves instead (Jakarra); «own»/«foe» the effects that
   * hit both sides hit only its side / the other one (Origin, Unbeing); «random_here» its side's
   * random picks prefer its district (War Machine); «hand_strongest» effects from its district that
   * pick a card of its side's hand pick the strongest (Hellcat); «covered_room» its side's covered
   * cards take no room (Namorita).
   */
  rule?: "convert" | "failed_side" | "halves" | "own" | "foe" | "random_here" | "hand_strongest" | "covered_room" | "must_play" | "first_elsewhere";
  /** Its Presenza can go below 0 (it still counts as 0 nowhere: the totals take it as it is). */
  negative?: boolean;
  /** Once `memo.inverted` is set (a «Fine partita» effect), its side's totals change sign (Aldrich Killian). */
  invertsTotals?: boolean;
  /** From the deck: when a card of its side would be eliminated, it jumps in and is eliminated instead (Tigra). */
  deckSave?: boolean;
  /** It can't be drawn before this turn: the draws skip it (Mad Jim Jaspers). */
  drawFrom?: number;
  /** When a «Fine partita» effect acts («all»: anybody's, «you»: its side's), it acts too, as this card (Dormamu). */
  copiesGameEnd?: "all" | "you";
  /** «Mentre è nella tua mano»: hears every event, like `react` for the units in play (Nyx, Luna). */
  handReact?: (g: ZoneGame, side: Side, entry: ZoneHandCard, event: ZoneEvent) => void;
  /** «In mano»: how this card's own Costo changes while it is in its owner's hand (CSV: Khonshu, Husk). */
  handCost?: (g: ZoneGame, side: Side, card: ZoneCard) => number;
  /** Who takes a tied district (null: nobody's rule). */
  tieBreak?: (g: ZoneGame, self: ZoneUnit, zone: number) => Side | null;
  /** True: the other side sees `unit` face down (Caligine, P311). */
  hides?: (g: ZoneGame, self: ZoneUnit, unit: ZoneUnit) => boolean;
  /** «Vale 0»: the cards in its district (all, or only the opposing ones) count 0 Presenza (Nullifier). */
  nullifies?: "all" | "foes";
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
  /** Cards outside the decks that effects may create (ZoneState.pool). */
  pool?: ZoneCard[];
}): ZoneGame {
  const { threats, decks, rng } = input;
  // A copy: an effect may change the length of the match (extendZoneMatch).
  const rules: ZoneRules = { ...input.rules, affinity: { ...input.rules.affinity } };
  if (threats.length !== rules.zones) throw new Error(`A zone match needs ${rules.zones} threats`);
  for (const side of SIDES) {
    if (decks[side].length !== rules.deckSize) throw new Error(`Deck ${side}: ${rules.deckSize} cards needed`);
    if (new Set(decks[side].map((card) => card.code)).size !== decks[side].length) throw new Error(`Deck ${side}: repeated character`);
  }
  const side = (deck: ZoneCard[]): ZoneSideState => ({
    deck: shuffle(rng, deck),
    hand: [],
    eliminated: [],
    discarded: [],
    exiled: [],
    charge: 0,
    spent: 0,
    chargeBonus: 0,
    objectives: [],
    lastArrivalEffect: null,
  });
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
    pool: input.pool ?? [],
  };
  const g: ZoneGame = { s, fx: input.effects, rng };
  // «Inizio partita»: every card of each deck, in deck order (side a first), before the draw.
  for (const sd of SIDES) {
    for (const card of [...s.sides[sd].deck]) {
      const start = g.fx[card.code]?.gameStart;
      if (start) start(g, sd, card);
    }
  }
  for (const sd of SIDES) for (let i = 0; i < rules.startingHand; i++) drawCard(g, sd);
  return g;
}

export function cloneZoneGame(g: ZoneGame, rng: Rng): ZoneGame {
  return { s: structuredClone(g.s), fx: g.fx, rng };
}

/** Draws the top card of the side's deck, if there is room in the hand (`start`: the draw of the turn). */
export function drawCard(g: ZoneGame, side: Side, start = false): ZoneHandCard | null {
  const st = g.s.sides[side];
  if (st.deck.length === 0 || st.hand.length >= g.s.rules.handLimit) return null;
  const at = st.deck.findIndex((c) => (g.fx[c.code]?.drawFrom ?? 0) <= g.s.turn);
  if (at < 0) return null;
  const card = st.deck.splice(at, 1)[0];
  const entry = addToHand(g, side, card, 0, 0, true);
  for (const m of g.s.marks) {
    if (m.kind === "watch_draws" && m.side !== side && entry) see(g, m.side, { kind: "draw", turn: g.s.turn, source: "P328", codes: [card.code] });
  }
  if (entry) {
    entry.drawnTurn = g.s.turn;
    if (g.s.turn >= 1) bump(g, side, "drawn");
    emit(g, { type: "drawn", side, card, ...(start ? { start } : {}) });
    g.fx[card.code]?.drawn?.(g, side, entry);
  }
  return entry;
}

/** Puts `card` into `side`'s hand, if there is room (`drawn`: it comes from the deck, drawCard). */
export function addToHand(g: ZoneGame, side: Side, card: ZoneCard, costDelta = 0, bonus = 0, drawn = false): ZoneHandCard | null {
  const st = g.s.sides[side];
  if (st.hand.length >= g.s.rules.handLimit) return null;
  const entry: ZoneHandCard = { hid: g.s.nextUid++, card, costDelta, bonus };
  st.hand.push(entry);
  if (!drawn) emit(g, { type: "hand_added", side, card });
  return entry;
}

export function isZoneGameOver(g: ZoneGame): boolean {
  return g.s.turn >= g.s.rules.turns;
}

/**
 * Starts the next turn: reveals a threat (turns 1-3), each side draws, Carica = turn + lasting
 * bonus + marks; then the «Inizio turno» effects of the cards in play, oldest first.
 */
export function startZoneTurn(g: ZoneGame): void {
  const s = g.s;
  if (isZoneGameOver(g)) throw new Error("The match is over");
  s.turn += 1;
  if (s.turn <= s.districts.length) s.districts[s.turn - 1].revealed = true;
  for (const side of SIDES) {
    drawCard(g, side, true);
    const extra = s.marks
      .filter((m): m is Extract<ZoneMark, { kind: "charge" }> => m.kind === "charge" && m.side === side && m.turn === s.turn)
      .reduce((sum, m) => sum + m.delta, 0);
    s.sides[side].charge = Math.max(0, s.turn + s.sides[side].chargeBonus + extra);
    s.sides[side].spent = 0;
  }
  for (const u of [...s.units].sort((x, y) => x.order - y.order)) {
    if (!isInPlay(g, u) || u.turn >= s.turn) continue;
    const start = effectOf(g, u)?.startTurn;
    if (start) acting(g, u, () => start(g, u));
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

/** The units in play with an active `rule` of that kind (ZoneEffect.rule). */
export function ruleHolders(g: ZoneGame, rule: NonNullable<ZoneEffect["rule"]>): ZoneUnit[] {
  return activeEffects(g).filter(([, e]) => e.rule === rule).map(([u]) => u);
}

/** The sides an effect that hits both sides hits now (Origin: only its side; Unbeing: only the other). */
export function symmetricSides(g: ZoneGame): Side[] {
  const own = ruleHolders(g, "own")[0];
  if (own) return [own.side];
  const foe = ruleHolders(g, "foe")[0];
  return foe ? [otherSide(foe.side)] : [...SIDES];
}

/** Whether a doubling of Presenza halves instead (Jakarra). */
export function doublingHalves(g: ZoneGame): boolean {
  return ruleHolders(g, "halves").length > 0;
}

/** Whether an effect acting now, picking a card of `side`'s hand, must pick the strongest (Hellcat). */
export function handPickForced(g: ZoneGame, side: Side): boolean {
  const src = g.acting;
  return !!src && src.side !== side && ruleHolders(g, "hand_strongest").some((u) => u.side === side && u.zone === src.zone);
}

export function hasFamily(unit: ZoneUnit, family: string): boolean {
  return unit.allFamilies || unit.family === family;
}

export function threatRequires(g: ZoneGame, zone: number, ability: string): boolean {
  const d = g.s.districts[zone];
  return d.revealed && d.threat.abilities.includes(ability);
}

export function freeSlots(g: ZoneGame, zone: number, side: Side): number {
  if (g.s.districts[zone]?.destroyed) return 0;
  const units = unitsIn(g, zone, side);
  const free = g.s.rules.slots - units.length;
  // Namorita: covered cards take no room (only worth checking when the district looks full).
  if (free > 0 || !ruleHolders(g, "covered_room").some((u) => u.side === side)) return free;
  return g.s.rules.slots - units.filter((u) => !isHiddenFrom(g, u, otherSide(side))).length;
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
  return unitsIn(g, zone, side).reduce((sum, u) => sum + (effectOf(g, u)?.negative ? basePresence(g, u) : Math.max(0, basePresence(g, u))), 0);
}

/** Whether `side` leads `zone` on base presences (the reading the ongoing effects use). */
export function leadsOnBase(g: ZoneGame, side: Side, zone: number): boolean {
  return baseTotal(g, zone, side) > baseTotal(g, zone, otherSide(side));
}

/** `barred`: per district, the sides that can't win it (ZoneEffect.forfeit); absent when none. */
export type ZoneBoard = { presence: Map<number, number>; totals: Record<Side, number>[]; barred?: Side[][] };

/** Every unit's Presenza now, ongoing effects included. */
export function computeBoard(g: ZoneGame): ZoneBoard {
  const s = g.s;
  const effects = activeEffects(g);
  const contrib = new Map<number, number>();
  const doublers = effects.filter(([, e]) => e.doublesOngoing).map(([u]) => u);
  const symOwn = effects.find(([, e]) => e.rule === "own")?.[0];
  const symFoe = effects.find(([, e]) => e.rule === "foe")?.[0];
  const sym: Side[] = symOwn ? [symOwn.side] : symFoe ? [otherSide(symFoe.side)] : [...SIDES];
  for (const [src, e] of effects) {
    if (!e.ongoing) continue;
    const factor = (doublers.some((d) => d !== src && d.side === src.side && d.zone === src.zone) ? 2 : 1) * (src.memo.ongoingTwice ? 2 : 1);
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
      if (e.nullifies && src.zone === u.zone && (e.nullifies === "all" ? sym.includes(u.side) : src.side !== u.side)) p = 0;
    }
    presence.set(u.uid, effects.some(([x, e]) => x === u && e.negative) ? p : Math.max(0, p));
  }
  const totals = s.districts.map((_, zone) => {
    const t: Record<Side, number> = { a: 0, b: 0 };
    for (const u of unitsIn(g, zone)) t[u.side] += presence.get(u.uid)!;
    return t;
  });
  const bonus = s.districts.map((): Record<Side, number> => ({ a: 0, b: 0 }));
  for (const [src, e] of effects) {
    e.zoneBonus?.(g, src, (zone, side, delta) => {
      if (zone >= 0 && zone < bonus.length) bonus[zone][side] += delta;
    });
  }
  const scale = s.districts.map((): Record<Side, number> => ({ a: 1, b: 1 }));
  for (const [src, e] of effects) {
    e.zoneScale?.(g, src, (zone, side, factor) => {
      if (zone >= 0 && zone < scale.length) scale[zone][side] *= factor;
    });
  }
  const inverted = new Set(effects.filter(([u, e]) => e.invertsTotals && u.memo.inverted).map(([u]) => u.side));
  totals.forEach((t, zone) => {
    for (const side of SIDES) {
      const raw = (t[side] + bonus[zone][side]) * (inverted.has(side) ? -1 : 1);
      t[side] = Math.floor(Math.max(0, raw) * scale[zone][side]);
    }
  });
  const forfeits = effects.filter(([, e]) => e.forfeit);
  if (forfeits.length === 0) return { presence, totals };
  const barred = s.districts.map((_, zone): Side[] =>
    SIDES.filter((side) => forfeits.some(([u, e]) => u.zone === zone && (e.forfeit === "self") === (u.side === side))),
  );
  return { presence, totals, barred };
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
    if (g.s.districts[zone]?.destroyed) return null;
    const leader = leaderOf(g, t, zone);
    return leader && board.barred?.[zone].includes(leader) ? null : leader;
  });
}

/** The districts next to `zone` (the first and the last too, while a «wrapsDistricts» card is in play). */
export function adjacentDistricts(g: ZoneGame, zone: number): number[] {
  const last = g.s.districts.length - 1;
  const out = g.s.districts.map((_, z) => z).filter((z) => Math.abs(z - zone) === 1);
  if (last >= 2 && (zone === 0 || zone === last) && activeEffects(g).some(([, e]) => e.wrapsDistricts)) out.push(zone === 0 ? last : 0);
  return out;
}

/** Who leads a district with totals `t` (ties: the tieBreak effects in it). */
function leaderOf(g: ZoneGame, t: Record<Side, number>, zone: number): Side | null {
  if (t.a > t.b) return "a";
  if (t.b > t.a) return "b";
  for (const [u, e] of activeEffects(g)) {
    if (u.zone === zone && e.tieBreak) {
      const winner = e.tieBreak(g, u, zone);
      if (winner) return winner;
    }
  }
  return null;
}

/** Adds one to a running count of `side` (ZoneSideState.counts). */
function bump(g: ZoneGame, side: Side, key: string): void {
  const st = g.s.sides[side];
  st.counts = { ...st.counts, [key]: (st.counts?.[key] ?? 0) + 1 };
}

/** Shuffles `side`'s deck («mescola»): the effects that wait for it hear about it. */
export function shuffleZoneDeck(g: ZoneGame, side: Side): void {
  const st = g.s.sides[side];
  st.deck = shuffle(g.rng, st.deck);
  log(g, `${side}: mazzo mescolato`);
  emit(g, { type: "shuffled", side });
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
  if (list.length === 0) return null;
  const pick = preferredPicks(g, list);
  return pick[Math.floor(g.rng() * pick.length)];
}

/** War Machine: while a card acts, its side's random picks of units or districts prefer the machine's district. */
function preferredPicks<T>(g: ZoneGame, list: T[]): T[] {
  const src = g.acting;
  if (!src || list.length < 2) return list;
  const here = ruleHolders(g, "random_here").find((u) => u.side === src.side);
  if (!here) return list;
  const zoneOf = (x: unknown) =>
    typeof x === "number" ? (x < g.s.districts.length ? x : null) : x && typeof x === "object" && "uid" in x && "zone" in x ? (x as ZoneUnit).zone : null;
  const fit = list.filter((x) => zoneOf(x) === here.zone);
  return fit.length > 0 ? fit : list;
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
  for (const side of SIDES) {
    const hand = g.s.sides[side].hand;
    for (const h of [...hand]) {
      const handReact = g.fx[h.card.code]?.handReact;
      if (handReact && hand.includes(h)) handReact(g, side, h, event);
    }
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
  else emit(g, { type: "gained", unit: target, amount: d, source });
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
  for (const holder of ruleHolders(g, "convert")) {
    // The first card each turn: the holder remembers the turn before trying, so a failure can't loop.
    if (holder.memo.convertTurn === g.s.turn) continue;
    holder.memo.convertTurn = g.s.turn;
    if (changeSide(g, target, holder.side)) return false;
  }
  if (target.code && !target.memo.stoodIn && standIn(g, target, by)) return false;
  const zone = target.zone;
  const wasActive = isActive(g, target);
  removeUnit(g, target);
  if (target.code) g.s.sides[target.side].eliminated.push(target);
  if (by !== null && by !== target.side) target.memo.lostTurn = g.s.turn;
  log(g, `${target.name} eliminata`, target.uid);
  emit(g, { type: "left", unit: target, from: zone });
  emit(g, { type: "eliminated", unit: target, zone, by }, wasActive ? [target] : []);
  return true;
}

/** Tigra: the first card of the target's deck with `deckSave` jumps into its district and is eliminated in its place. */
function standIn(g: ZoneGame, target: ZoneUnit, by: Side | null): boolean {
  const deck = g.s.sides[target.side].deck;
  const at = deck.findIndex((c) => g.fx[c.code]?.deckSave);
  if (at < 0) return false;
  const card = deck.splice(at, 1)[0];
  const unit = makeUnit(g, target.side, target.zone, card);
  unit.memo.stoodIn = 1;
  g.s.units.push(unit);
  log(g, `${unit.name} salta dal mazzo al posto di ${target.name}`, unit.uid);
  if (eliminate(g, unit, by)) return true;
  // Protected after all: it stays in play, and the target goes.
  return false;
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
  const wasActive = isActive(g, target);
  removeUnit(g, target);
  const entry = card ? addToHand(g, target.side, card, costDelta, bonus) : null;
  if (entry) bump(g, target.side, "returned");
  emit(g, { type: "left", unit: target, from: zone });
  emit(g, { type: "returned", unit: target, ...(entry ? { hid: entry.hid } : {}) }, wasActive ? [target] : []);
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
    effect: card.code in g.fx ? (g.s.sides[side].objectives.includes(card.code) && `${card.code}+obj` in g.fx ? `${card.code}+obj` : card.code) : null,
    silenced: false,
    turn: g.s.turn,
    order: g.s.nextOrder++,
    memo: card.disguise ? { trueBase: card.disguise.presence } : {},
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

export function silence(g: ZoneGame, target: ZoneUnit, by: Side | null = null): void {
  if (!isInPlay(g, target) || target.silenced) return;
  target.silenced = true;
  emit(g, { type: "silenced", unit: target, by });
}

/** Whether `side`'s next card into `zone` ignores the play rules («free» next_card mark). */
function freePlay(g: ZoneGame, side: Side, zone: number): boolean {
  return g.s.marks.some(
    (m) => m.kind === "next_card" && m.what === "free" && m.side === side && (m.zone === null || m.zone === zone) && (m.turn === null || m.turn === g.s.turn) && m.count !== 0,
  );
}

export function addMark(g: ZoneGame, mark: ZoneMark): void {
  g.s.marks.push(mark);
}

/** Runs another card's arrival effect as if `self` had it (Multitude). */
export function runArrivalOf(g: ZoneGame, code: string, self: ZoneUnit): void {
  g.fx[code]?.arrive?.(g, self);
}

function discard(g: ZoneGame, side: Side, card: ZoneCard, from: "hand" | "deck", by: Side | null): void {
  g.s.sides[side].discarded.push(card);
  log(g, `${side}: ${card.code} scartata`);
  const own = g.fx[card.code]?.discarded;
  if (own) own(g, side, card, from);
  emit(g, { type: "discarded", side, card, from, by });
}

/** «Scarta»: a card of `side`'s hand goes to the discard pile. Returns whether it happened. */
export function discardFromHand(g: ZoneGame, side: Side, hid: number, by: Side | null): boolean {
  const st = g.s.sides[side];
  const entry = st.hand.find((h) => h.hid === hid);
  if (!entry) return false;
  st.hand = st.hand.filter((h) => h !== entry);
  discard(g, side, entry.card, "hand", by);
  return true;
}

/** «Scarta dal mazzo»: the top `count` cards of `side`'s deck go to the discard pile. Returns how many. */
export function discardFromDeck(g: ZoneGame, side: Side, count: number, by: Side | null): number {
  let done = 0;
  while (done < count && g.s.sides[side].deck.length > 0) {
    discard(g, side, g.s.sides[side].deck.shift()!, "deck", by);
    done += 1;
  }
  return done;
}

/** Takes a card out of `side`'s discard pile (to bring it back: addToHand, putIntoPlay…). */
export function takeFromDiscard(g: ZoneGame, side: Side, card: ZoneCard): ZoneCard | null {
  const st = g.s.sides[side];
  if (!st.discarded.includes(card)) return null;
  st.discarded = st.discarded.filter((c) => c !== card);
  return card;
}

/**
 * «Esilia»: the unit leaves the match for good, unless something protects it from elimination.
 * It does not go among the eliminated, so nothing brings it back and nothing «on elimination» fires.
 */
export function exile(g: ZoneGame, target: ZoneUnit, by: Side | null): boolean {
  if (!isInPlay(g, target) || guarded(g, "eliminate", target, by)) return false;
  const zone = target.zone;
  removeUnit(g, target);
  const card = cardOfUnit(target);
  if (card) g.s.sides[target.side].exiled.push(card);
  log(g, `${target.name} esiliata`, target.uid);
  emit(g, { type: "left", unit: target, from: zone });
  emit(g, { type: "exiled", unit: target, zone, by });
  return true;
}

/** «Esilia» a card of a hand, of a deck or of the discard pile. Returns whether it happened. */
export function exileCard(g: ZoneGame, side: Side, card: ZoneCard): boolean {
  const st = g.s.sides[side];
  const inHand = st.hand.find((h) => h.card === card);
  if (inHand) st.hand = st.hand.filter((h) => h !== inHand);
  else if (st.deck.includes(card)) st.deck = st.deck.filter((c) => c !== card);
  else if (st.discarded.includes(card)) st.discarded = st.discarded.filter((c) => c !== card);
  else return false;
  st.exiled.push(card);
  log(g, `${side}: ${card.code} esiliata`);
  return true;
}

/**
 * «Distrugge il quartiere»: every card there is eliminated (protections don't count), and from now on
 * nobody plays or moves there and nobody leads it.
 */
export function destroyZone(g: ZoneGame, zone: number, by: Side | null): void {
  const d = g.s.districts[zone];
  if (!d || d.destroyed) return;
  d.destroyed = true;
  log(g, `Il quartiere ${zone + 1} è distrutto`);
  for (const u of unitsIn(g, zone).sort((x, y) => x.order - y.order)) {
    const wasActive = isActive(g, u);
    removeUnit(g, u);
    if (u.code) g.s.sides[u.side].eliminated.push(u);
    if (by !== null && by !== u.side) u.memo.lostTurn = g.s.turn;
    emit(g, { type: "left", unit: u, from: zone });
    emit(g, { type: "eliminated", unit: u, zone, by }, wasActive ? [u] : []);
  }
}

/** «Passa dall'altra parte»: the unit goes over to the other side, same district, if there is room there. */
export function changeSide(g: ZoneGame, target: ZoneUnit, by: Side | null): boolean {
  if (!isInPlay(g, target)) return false;
  const to = otherSide(target.side);
  if (freeSlots(g, target.zone, to) <= 0 || guarded(g, "control", target, by)) {
    if (ruleHolders(g, "failed_side").length > 0) eliminate(g, target, by);
    return false;
  }
  const from = target.side;
  target.side = to;
  log(g, `${target.name} passa dall'altra parte nel quartiere ${target.zone + 1}`, target.uid);
  emit(g, { type: "side_changed", unit: target, from, by });
  return true;
}

/**
 * «Si trasforma»: the unit becomes `card` (code, abilities, Costo, written Presenza and effect);
 * its lasting changes stay unless `keepBonus` is false. No arrival effect.
 */
export function transform(g: ZoneGame, target: ZoneUnit, card: ZoneCard, keepBonus = true): boolean {
  if (!isInPlay(g, target)) return false;
  const from = target.code;
  target.code = card.code;
  target.name = card.code;
  target.faction = card.faction;
  target.family = familyOfStats(card.stats, g.s.families);
  target.allFamilies = false;
  target.rarityRank = card.rarityRank;
  target.stats = card.stats;
  target.cost = card.cost;
  target.base = card.presence;
  if (!keepBonus) target.bonus = 0;
  target.effect = card.code in g.fx ? card.code : null;
  target.memo = {};
  log(g, `${from ?? "gettone"} diventa ${card.code}`, target.uid);
  emit(g, { type: "transformed", unit: target, from });
  return true;
}

/** «Fonde con sé»: `self` absorbs the written Presenza of `cards` (already taken from where they were). */
export function absorb(g: ZoneGame, self: ZoneUnit, cards: ZoneCard[]): number {
  if (!isInPlay(g, self) || cards.length === 0) return 0;
  const gain = cards.reduce((sum, c) => sum + c.presence, 0);
  self.bonus += gain;
  log(g, `${self.name} fonde con sé ${cards.map((c) => c.code).join(", ")} (+${gain})`, self.uid);
  return gain;
}

/**
 * Takes out of the hands and/or decks of `sides` every card `pick` wants (for a fusion). Returns
 * them; they go nowhere else.
 */
export function takeCards(g: ZoneGame, sides: Side[], places: { hand?: boolean; deck?: boolean }, pick: (card: ZoneCard) => boolean): ZoneCard[] {
  const taken: ZoneCard[] = [];
  for (const side of sides) {
    const st = g.s.sides[side];
    if (places.hand) {
      const out = st.hand.filter((h) => pick(h.card));
      st.hand = st.hand.filter((h) => !out.includes(h));
      taken.push(...out.map((h) => h.card));
    }
    if (places.deck) {
      const out = st.deck.filter(pick);
      st.deck = st.deck.filter((c) => !out.includes(c));
      taken.push(...out);
    }
  }
  return taken;
}

/** Puts `card` into `side`'s deck: on top, at the bottom or in a random place. */
export function addToDeck(g: ZoneGame, side: Side, card: ZoneCard, where: "top" | "bottom" | "random"): void {
  const deck = g.s.sides[side].deck;
  if (where === "top") deck.unshift(card);
  else if (where === "bottom") deck.push(card);
  else deck.splice(Math.floor(g.rng() * (deck.length + 1)), 0, card);
}

/** «Una carta a caso» created from outside the decks (ZoneState.pool); null if none fits. */
export function randomPoolCard(g: ZoneGame, pick: (card: ZoneCard) => boolean = () => true): ZoneCard | null {
  const card = atRandom(g, g.s.pool.filter(pick));
  return card ? { ...card, stats: { ...card.stats } } : null;
}

/** Carica of this turn only (an effect at the start of the turn or an activation). */
export function addCharge(g: ZoneGame, side: Side, delta: number): void {
  const st = g.s.sides[side];
  st.charge = Math.max(0, st.charge + delta);
}

/** «Carica massima»: a lasting change of the Carica of every turn from the next one. */
export function addLastingCharge(g: ZoneGame, side: Side, delta: number): void {
  g.s.sides[side].chargeBonus += delta;
}

/** The Carica `side` left unspent this turn (for «la Carica che non usi resta»). */
export function unspentCharge(g: ZoneGame, side: Side): number {
  return Math.max(0, g.s.sides[side].charge - g.s.sides[side].spent);
}

/** «La partita dura N turni in più» (or fewer, never below the turn under way). */
export function extendZoneMatch(g: ZoneGame, delta: number): void {
  const turns = Math.min(g.s.rules.maxTurns ?? g.s.rules.turns, Math.max(g.s.turn, g.s.rules.turns + delta));
  if (turns === g.s.rules.turns) return;
  g.s.rules.turns = turns;
  log(g, `La partita dura ${turns} turni`);
}

/** Whether `side` may activate `unit` this turn. */
export function canActivateZoneUnit(g: ZoneGame, side: Side, unit: ZoneUnit): boolean {
  if (!isInPlay(g, unit) || unit.side !== side || unit.turn >= g.s.turn) return false;
  const e = effectOf(g, unit);
  if (!e?.activate) return false;
  if (e.activateEachTurn ? unit.memo.activatedTurn === g.s.turn : unit.memo.activated) return false;
  if ((e.activateCost ?? 0) > g.s.sides[side].charge) return false;
  return !e.canActivate || e.canActivate(g, unit);
}

/** The Carica activating `unit` costs (0: free, or nothing to activate). */
export function zoneActivationCost(g: ZoneGame, unit: ZoneUnit): number {
  return effectOf(g, unit)?.activateCost ?? 0;
}

/** The Carica a side's activations of this turn cost (uids of its units). */
export function zoneActivationsCost(g: ZoneGame, uids: number[]): number {
  return uids.reduce((sum, uid) => {
    const unit = g.s.units.find((u) => u.uid === uid);
    return sum + (unit ? zoneActivationCost(g, unit) : 0);
  }, 0);
}

function activateUnit(g: ZoneGame, unit: ZoneUnit): void {
  if (!canActivateZoneUnit(g, unit.side, unit)) return;
  const activate = effectOf(g, unit)!.activate!;
  unit.memo.activated = 1;
  unit.memo.activatedTurn = g.s.turn;
  log(g, `${unit.side}: ${unit.name} attivata`, unit.uid);
  acting(g, unit, () => activate(g, unit));
  emit(g, { type: "activated", unit });
  const twice = g.s.marks.find((m) => m.kind === "double_activation" && m.side === unit.side && m.source !== unit.uid);
  if (twice) {
    g.s.marks = g.s.marks.filter((m) => m !== twice);
    triggerActivation(g, unit);
  }
}

/** Runs `unit`'s «Attiva» effect once more, free and without using it up (Bor, Scattershot). */
export function triggerActivation(g: ZoneGame, unit: ZoneUnit): void {
  const e = effectOf(g, unit);
  if (!isInPlay(g, unit) || !e?.activate || (e.canActivate && !e.canActivate(g, unit))) return;
  const activate = e.activate;
  acting(g, unit, () => activate(g, unit));
  emit(g, { type: "activated", unit });
}

/** End of turn: the objectives of the cards in hand and in play that are done get their reward. */
function checkObjectives(g: ZoneGame): void {
  for (const side of SIDES) {
    const st = g.s.sides[side];
    const holders: [ZoneCard, ZoneUnit | null][] = [
      ...st.hand.map((h): [ZoneCard, null] => [h.card, null]),
      ...unitsOf(g, side)
        .filter((u) => cardOfUnit(u) !== null && !u.silenced)
        .sort((x, y) => x.order - y.order)
        .map((u): [ZoneCard, ZoneUnit] => [cardOfUnit(u)!, u]),
    ];
    for (const [card, unit] of holders) {
      const objective = g.fx[card.code]?.objective;
      if (!objective || st.objectives.includes(card.code)) continue;
      if (unit && !isInPlay(g, unit)) continue;
      if (!objective.done(g, side, card, unit)) continue;
      st.objectives.push(card.code);
      log(g, `${side}: obiettivo di ${card.code} completato`);
      if (unit) acting(g, unit, () => objective.reward(g, side, card, unit));
      else objective.reward(g, side, card, null);
    }
  }
}

// ---------------------------------------------------------------------------
// Playing
// ---------------------------------------------------------------------------

function playRules(g: ZoneGame, side: Side, zone: number, card: ZoneCard): { blocked: boolean; costDelta: number } {
  if (g.s.districts[zone]?.destroyed) return { blocked: true, costDelta: 0 };
  const rules = playRulesAsWritten(g, side, zone, card);
  return rules.blocked && freePlay(g, side, zone) ? { blocked: false, costDelta: rules.costDelta } : rules;
}

function playRulesAsWritten(g: ZoneGame, side: Side, zone: number, card: ZoneCard): { blocked: boolean; costDelta: number } {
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
  const own = g.fx[entry.card.code]?.playSelf;
  if (own && !own(g, side, zone, entry.card) && !freePlay(g, side, zone)) return null;
  const rule = playRules(g, side, zone, entry.card);
  if (rule.blocked) return null;
  let cost = entry.card.cost + entry.costDelta + rule.costDelta + (g.fx[entry.card.code]?.handCost?.(g, side, entry.card) ?? 0);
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

/** Checks a side's activations for this turn (uids of its units); throws on an illegal one. */
export function validateZoneActivations(g: ZoneGame, side: Side, activations: number[]): void {
  if (new Set(activations).size !== activations.length) throw new Error("A card activated twice");
  for (const uid of activations) {
    const unit = g.s.units.find((u) => u.uid === uid);
    if (!unit || !canActivateZoneUnit(g, side, unit)) throw new Error("That card cannot be activated");
  }
}

function playsCost(g: ZoneGame, side: Side, plays: ZonePlay[]): number {
  return plays.reduce((sum, p) => sum + (zonePlayCost(g, side, p.hid, p.zone) ?? 0), 0);
}

/** Which side reveals first: a «reveal first» mark, else the one leading more districts; a tie is drawn. */
export function revealOrder(g: ZoneGame): Side[] {
  const marked = SIDES.filter((sd) => g.s.marks.some((m) => m.kind === "reveal_first" && m.side === sd && (m.turn === null || m.turn === g.s.turn)));
  if (marked.length === 1) return [marked[0], otherSide(marked[0])];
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

/** The «next card» marks that hit `unit` now, `when` before or after its arrival (each used once). */
function consumeNextCard(g: ZoneGame, unit: ZoneUnit, when: "before" | "after"): Extract<ZoneMark, { kind: "next_card" }>[] {
  const hit: Extract<ZoneMark, { kind: "next_card" }>[] = [];
  for (const m of g.s.marks) {
    if (m.kind !== "next_card" || m.side !== unit.side || m.source === unit.uid) continue;
    if ((m.what === "zero" || m.what === "boost" || m.what === "free" || m.what === "numbers") !== (when === "before")) continue;
    if ((m.zone !== null && m.zone !== unit.zone) || (m.turn !== null && m.turn !== g.s.turn) || m.count === 0) continue;
    if (m.count !== null) m.count -= 1;
    hit.push(m);
  }
  return hit;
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
  if (entry.drawnTurn !== undefined) unit.memo.drawnTurn = entry.drawnTurn;
  const brand = entry.marks?.find((m) => m.kind === "brand");
  if (brand) unit.memo.brandedBy = brand.source;
  if (entry.marks?.some((m) => m.kind === "double")) unit.memo.ongoingTwice = 1;
  g.s.units.push(unit);
  log(g, `${side}: ${unit.name} nel quartiere ${play.zone + 1}`, unit.uid);
  const marks = consumeSilenceMarks(g, unit);
  if (marks.silenced) unit.silenced = true;
  consumeBoosts(g, unit);
  for (const m of consumeNextCard(g, unit, "before")) {
    if (m.what === "zero") unit.base = 0;
    else if (m.what === "boost") unit.bonus += m.delta;
    else if (m.what === "numbers" && unit.code && g.fx[`${unit.code}+1`]) unit.effect = `${unit.code}+1`;
  }
  emit(g, { type: "arrived", unit });
  const e = effectOf(g, unit);
  if (e?.arrive && !marks.arriveBlocked && isInPlay(g, unit)) {
    const arrive = e.arrive;
    acting(g, unit, () => arrive(g, unit));
    st.lastArrivalEffect = unit.effect;
    emit(g, { type: "arrive_effect", unit });
  }
  for (const m of consumeNextCard(g, unit, "after")) {
    if (!isInPlay(g, unit)) break;
    if (m.what === "eliminate") eliminate(g, unit, null);
    else {
      const zone = unit.zone;
      if (returnToHand(g, unit)) addToken(g, side, zone, "Esca", 0);
    }
  }
  return unit;
}

/**
 * Plays a whole turn: each side in reveal order activates (`activations`: uids of its units) and
 * reveals its plays; then the end-of-turn effects and the objectives; after the last turn, the
 * «Fine partita» effects.
 */
export function resolveZoneTurn(g: ZoneGame, chosen: Record<Side, ZonePlay[]>, activations?: Partial<Record<Side, number[]>>): void {
  const plays = { ...chosen };
  for (const side of SIDES) {
    validateZonePlays(g, side, plays[side]);
    plays[side] = forcedPlays(g, side, plays[side], zoneActivationsCost(g, activations?.[side] ?? []));
  }
  for (const side of SIDES) {
    validateZonePlays(g, side, plays[side]);
    validateZoneActivations(g, side, activations?.[side] ?? []);
    const spent = playsCost(g, side, plays[side]) + zoneActivationsCost(g, activations?.[side] ?? []);
    if (spent > g.s.sides[side].charge) throw new Error("Not enough Carica");
    g.s.sides[side].spent = spent;
  }
  for (const side of revealOrder(g)) {
    for (const uid of activations?.[side] ?? []) {
      const unit = g.s.units.find((u) => u.uid === uid);
      if (unit) activateUnit(g, unit);
    }
    for (const play of plays[side]) revealPlay(g, side, play);
  }
  const ordered = [...g.s.units].sort((x, y) => x.order - y.order);
  for (const u of ordered) {
    if (!isInPlay(g, u)) continue;
    const endTurn = effectOf(g, u)?.endTurn;
    if (endTurn) acting(g, u, () => endTurn(g, u));
  }
  for (const side of SIDES) {
    const st = g.s.sides[side];
    for (const h of [...st.hand]) if (st.hand.includes(h)) g.fx[h.card.code]?.handEndTurn?.(g, side, h);
    for (const h of [...st.hand]) {
      for (const m of h.marks ?? []) if (m.kind === "poison") h.bonus -= m.amount;
      if (h.marks?.some((m) => m.kind === "doom" && m.turn < g.s.turn)) discardFromHand(g, side, h.hid, otherSide(side));
    }
  }
  checkObjectives(g);
  if (isZoneGameOver(g)) {
    for (const u of g.s.units) {
      if (u.memo.trueBase === undefined) continue;
      u.base = u.memo.trueBase;
      u.bonus = 0;
      delete u.memo.trueBase;
      log(g, `${u.name} si rivela: era un travestimento`, u.uid);
    }
    for (const u of [...g.s.units].sort((x, y) => x.order - y.order)) {
      if (!isInPlay(g, u)) continue;
      const gameEnd = effectOf(g, u)?.gameEnd;
      if (!gameEnd) continue;
      acting(g, u, () => gameEnd(g, u));
      for (const [c, e] of activeEffects(g)) {
        if (c === u || !e.copiesGameEnd || (e.copiesGameEnd === "you" && c.side !== u.side)) continue;
        acting(g, c, () => gameEnd(g, c));
      }
    }
  }
  g.s.marks = g.s.marks.filter((m) => !("turn" in m) || m.turn === null || m.turn > g.s.turn);
}

/** Every play `side` could add to `plays` now within `budget` Carica. */
function playsToAdd(g: ZoneGame, side: Side, plays: ZonePlay[], budget: number): ZonePlay[] {
  const used = new Set(plays.map((p) => p.hid));
  const left = budget - playsCost(g, side, plays);
  const out: ZonePlay[] = [];
  for (const h of g.s.sides[side].hand) {
    if (used.has(h.hid)) continue;
    for (let zone = 0; zone < g.s.districts.length; zone++) {
      const cost = zonePlayCost(g, side, h.hid, zone);
      if (cost === null || cost > left) continue;
      const room = freeSlots(g, zone, side) - plays.filter((p) => p.zone === zone).length;
      if (room > 0 || entersFull(g, h.card)) out.push({ hid: h.hid, zone });
    }
  }
  return out;
}

/**
 * The plays the rules make of the chosen ones: at random (Purple Man), at least one card when one
 * fits (Beak), the first card away from a district when it can go elsewhere (Prestige, Ben Reilly).
 */
function forcedPlays(g: ZoneGame, side: Side, chosen: ZonePlay[], activationCost: number): ZonePlay[] {
  const budget = g.s.sides[side].charge - activationCost;
  let plays = chosen;
  if (g.s.marks.some((m) => m.kind === "autoplay" && m.side === side && m.turn === g.s.turn)) {
    plays = [];
    for (;;) {
      const next = atRandom(g, playsToAdd(g, side, plays, budget));
      if (!next) break;
      plays = [...plays, next];
    }
    log(g, `${side}: le carte si giocano da sole`);
  }
  if (plays.length === 0 && ruleHolders(g, "must_play").length > 0) {
    const one = atRandom(g, playsToAdd(g, side, [], budget));
    if (one) {
      plays = [one];
      log(g, `${side}: deve giocare almeno una carta`);
    }
  }
  const away = new Set<number>([
    ...ruleHolders(g, "first_elsewhere").map((u) => u.zone),
    ...g.s.marks.filter((m) => m.kind === "first_elsewhere" && m.side === side && m.turn === g.s.turn).map((m) => (m as { zone: number }).zone),
  ]);
  if (plays.length > 0 && away.has(plays[0].zone)) {
    const rest = plays.slice(1);
    const options = playsToAdd(g, side, rest, budget).filter((p) => p.hid === plays[0].hid && !away.has(p.zone));
    const moved = atRandom(g, options);
    if (moved) {
      plays = [moved, ...rest];
      log(g, `${side}: la prima carta va nel quartiere ${moved.zone + 1}`);
    }
  }
  return plays;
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
