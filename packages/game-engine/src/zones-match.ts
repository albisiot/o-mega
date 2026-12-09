// Modalità a zone (docs/ZONES.md), phase 1: a match against the bot as the server plays it. The
// server keeps only the setup, the seed and the player's plays of every turn, with the answers to
// the choices their effects asked (zones-choice.ts); from them replayZoneMatch gives back the
// whole match (the bot's plays follow from the seed), so nothing the client sends decides an
// outcome. zoneView is what the player may see: their hand, the board without the cards the bot's
// effects keep covered, the threats revealed (or seen thanks to an effect), what their effects
// showed them, how many cards the bot holds.

import { mulberry32, shuffle, type Rng } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  canActivateZoneUnit,
  computeBoard,
  createZoneGame,
  isHiddenFrom,
  isZoneGameOver,
  resolveZoneTurn,
  startZoneTurn,
  unitsIn,
  validateZoneActivations,
  validateZonePlays,
  zoneActivationCost,
  zoneLeaders,
  zonePlayCost,
  zoneResult,
  type ZoneCard,
  type ZoneEffects,
  type ZoneGame,
  type ZoneIntel,
  type ZoneLogEntry,
  type ZonePlay,
  type ZoneResult,
  type ZoneRules,
} from "./zones.ts";
import { chooseZoneBotActivations, chooseZoneBotPlays } from "./zones-ai.ts";
import { ZoneChoiceNeeded, zoneAnswerDecider } from "./zones-choice.ts";
import { zoneEffectsWithSpecs, type ZoneCardEffect } from "./zones-templates.ts";

/** The player is side a, the bot side b. */
export const ZONE_PLAYER: Side = "a";
export const ZONE_BOT: Side = "b";

/** A deck card as the server stores it: the engine's card and the catalog row it comes from. */
export type ZoneDeckCard = ZoneCard & { definitionId: string };

export type ZoneMatchSetup = {
  rules: ZoneRules;
  threats: Threat[];
  spareThreats: Threat[];
  families: AbilityFamilies;
  /** In the order the player chose (a) or the bot drew (b); the engine shuffles them with the seed. */
  decks: Record<Side, ZoneDeckCard[]>;
  /** Cards outside the decks that effects may create (ZoneState.pool); missing in older matches. */
  pool?: ZoneCard[];
  /**
   * The effects set in the EDITOR for the cards of this match, by code, as they were when it
   * started (zones-templates.ts): an edit never changes a match under way. One spec or a list
   * (older matches have one each).
   */
  effects?: Record<string, ZoneCardEffect>;
};

/** A threat as the server draws it: the engine's threat and its district on the map. */
export type ZoneThreatOption = Threat & { district: string | null };

/** Three threats of different districts when possible, plus three spare ones (Millenario). */
export function drawZoneThreats(rng: Rng, pool: ZoneThreatOption[], count: number): { threats: Threat[]; spare: Threat[] } {
  const shuffled = shuffle(rng, pool);
  const chosen: ZoneThreatOption[] = [];
  const seen = new Set<string>();
  for (const t of shuffled) {
    if (chosen.length === count) break;
    if (t.district && seen.has(t.district)) continue;
    if (t.district) seen.add(t.district);
    chosen.push(t);
  }
  for (const t of shuffled) if (chosen.length < count && !chosen.includes(t)) chosen.push(t);
  if (chosen.length < count) throw new Error("Not enough threats for a zone match");
  const plain = (t: ZoneThreatOption): Threat => ({ id: t.id, level: t.level, abilities: t.abilities });
  return { threats: chosen.map(plain), spare: shuffled.filter((t) => !chosen.includes(t)).slice(0, 3).map(plain) };
}

/** The cards effects may create in a match: `count` characters of the pool, plain engine cards. */
export function drawZonePool(rng: Rng, pool: ZoneDeckCard[], count: number): ZoneCard[] {
  return shuffle(rng, pool)
    .slice(0, count)
    .map((c) => ({ code: c.code, faction: c.faction, rarityRank: c.rarityRank, stats: c.stats, cost: c.cost, presence: c.presence }));
}

/**
 * The bot's deck: for each card of the player's, a different character of the same rarity drawn
 * from the pool (any rarity if that one runs out), so that both decks are worth the same.
 */
export function drawZoneBotDeck(rng: Rng, pool: ZoneDeckCard[], player: ZoneDeckCard[]): ZoneDeckCard[] {
  const left = shuffle(rng, pool);
  const deck: ZoneDeckCard[] = [];
  const take = (pick: (c: ZoneDeckCard) => boolean) => {
    const i = left.findIndex((c) => pick(c) && !deck.some((d) => d.code === c.code));
    if (i < 0) return false;
    deck.push(left[i]);
    left.splice(i, 1);
    return true;
  };
  for (const card of player) {
    if (!take((c) => c.rarityRank === card.rarityRank)) take(() => true);
  }
  if (deck.length !== player.length) throw new Error("Not enough characters for the bot's deck");
  return deck;
}

/** The bot's plays of a turn follow from the seed and the turn alone. */
function botRng(seed: number, turn: number): Rng {
  return mulberry32((seed + 7919 * turn) >>> 0);
}

/** A match on the server: the engine's game, its seed and how many turns were played. */
export type ZoneMatch = { g: ZoneGame; seed: number; played: number };

export function isZoneMatchOver(m: ZoneMatch): boolean {
  return m.played >= m.g.s.rules.turns;
}

/** A new match at the start of turn 1. */
export function startZoneMatch(setup: ZoneMatchSetup, seed: number, effects: ZoneEffects): ZoneMatch {
  const g = createZoneGame({
    rules: setup.rules,
    threats: setup.threats,
    spareThreats: setup.spareThreats,
    decks: setup.decks,
    families: setup.families,
    effects: zoneEffectsWithSpecs(effects, setup.effects),
    rng: mulberry32(seed >>> 0),
    pool: setup.pool,
  });
  startZoneTurn(g);
  return { g, seed, played: 0 };
}

/**
 * Plays the turn under way: the player's plays (checked: throws on an illegal one), the bot's,
 * then the next turn starts unless the match is over. `answers`: the player's choices inside
 * their effects, in order; `activations`: the uids of the player's cards they activate. Returns the log lines of the turn played. Throws ZoneChoiceNeeded
 * (with the lines so far) when an effect asks one more choice: the game is then half-played and
 * must be thrown away (the server replays it from the start).
 */
export function playZoneTurn(m: ZoneMatch, plays: ZonePlay[], answers: number[] = [], activations: number[] = []): ZoneLogEntry[] {
  const g = m.g;
  if (isZoneMatchOver(m)) throw new Error("The match is over");
  validateZonePlays(g, ZONE_PLAYER, plays);
  validateZoneActivations(g, ZONE_PLAYER, activations);
  const bot = chooseZoneBotPlays(g, ZONE_BOT, botRng(m.seed, g.s.turn));
  const botActivations = chooseZoneBotActivations(g, ZONE_BOT, bot);
  const from = g.s.log.length;
  const person = zoneAnswerDecider(answers);
  g.decide = { [ZONE_PLAYER]: person.decide };
  try {
    resolveZoneTurn(g, { [ZONE_PLAYER]: plays, [ZONE_BOT]: bot } as Record<Side, ZonePlay[]>, { [ZONE_PLAYER]: activations, [ZONE_BOT]: botActivations });
  } catch (error) {
    if (error instanceof ZoneChoiceNeeded) error.lines = g.s.log.slice(from);
    throw error;
  } finally {
    delete g.decide;
  }
  if (person.used() !== answers.length) throw new Error("Too many answers");
  const lines = g.s.log.slice(from);
  m.played += 1;
  if (!isZoneGameOver(g)) startZoneTurn(g);
  return lines;
}

/** A turn as the server keeps it: the player's plays, their answers to the effects' choices, the cards they activate. */
export type ZoneTurnInput = { plays: ZonePlay[]; answers?: number[]; activations?: number[] };

/** The whole match again from what the server keeps; also the log of the last turn played. */
export function replayZoneMatch(
  setup: ZoneMatchSetup,
  seed: number,
  turns: (ZoneTurnInput | ZonePlay[])[],
  effects: ZoneEffects,
): { match: ZoneMatch; lastTurn: ZoneLogEntry[] } {
  const match = startZoneMatch(setup, seed, effects);
  let lastTurn: ZoneLogEntry[] = [];
  for (const turn of turns) {
    const input = Array.isArray(turn) ? { plays: turn } : turn;
    lastTurn = playZoneTurn(match, input.plays, input.answers ?? [], input.activations ?? []);
  }
  return { match, lastTurn };
}

/** The activations the client sent (uids of the player's cards); throws on anything else. */
export function parseZoneActivations(value: unknown, maxActivations: number): number[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > maxActivations) throw new Error("invalid activations");
  return value.map((uid) => {
    if (!Number.isInteger(uid) || (uid as number) < 1) throw new Error("invalid activations");
    return uid as number;
  });
}

/** The plays the client sent, as plain numbers; throws on anything else. */
export function parseZonePlays(value: unknown, maxPlays: number): ZonePlay[] {
  if (!Array.isArray(value) || value.length > maxPlays) throw new Error("invalid plays");
  return value.map((p) => {
    const hid = (p as { hid?: unknown })?.hid;
    const zone = (p as { zone?: unknown })?.zone;
    if (!Number.isInteger(hid) || !Number.isInteger(zone)) throw new Error("invalid plays");
    return { hid: hid as number, zone: zone as number };
  });
}

// ---------------------------------------------------------------------------
// What the player sees
// ---------------------------------------------------------------------------

export type ZoneViewUnit = {
  uid: number;
  side: Side;
  /** The character's code; null for a token or a covered card. */
  code: string | null;
  /** Tokens only: their name (Agente, Scheggia…). */
  token: string | null;
  /** Face down for the viewer (an effect of the other side hides it): no code, Presenza or Costo. */
  covered: boolean;
  presence: number | null;
  cost: number | null;
  silenced: boolean;
  /** The turn it arrived in (to light up the cards of the last turn). */
  turn: number;
  /** The viewer may activate it this turn («All'attivazione»). */
  canActivate: boolean;
  /** The Carica its activation costs (0: free). */
  activateCost: number;
};

export type ZoneViewHandCard = {
  hid: number;
  code: string;
  presence: number;
  /** What it costs in each district now; null: it cannot go there (closed, or no room left). */
  costs: (number | null)[];
};

export type ZoneViewDistrict = {
  /** null until revealed (turns 1-3) or seen thanks to an effect. */
  threat: Threat | null;
  /** The threat is shown only because one of the viewer's effects let them see it. */
  peeked: boolean;
  silenced: boolean;
  /** Destroyed: nobody plays there any more and nobody wins it. */
  destroyed: boolean;
  units: ZoneViewUnit[];
  /** The totals of the cards the viewer sees (the covered ones are left out). */
  totals: Record<Side, number>;
  /** How many covered cards of the other side are in this district. */
  covered: number;
  /** null for a tie, and when covered cards keep it unknown. */
  leader: Side | null;
};

export type ZoneView = {
  turn: number;
  turns: number;
  slots: number;
  charge: number;
  hand: ZoneViewHandCard[];
  deck: number;
  /** The viewer's discard pile (codes, oldest first). */
  discarded: string[];
  foe: { hand: number; deck: number; discarded: string[] };
  districts: ZoneViewDistrict[];
  /** The log lines of the last turn played (card codes as names, «a:» the player, «b:» the bot). */
  lastTurn: ZoneLogEntry[];
  /** What the viewer's effects have shown them, oldest first. */
  seen: ZoneIntel[];
  over: boolean;
  result: ZoneResult | null;
};

/** The token that stands for a covered card in the log lines. */
export const ZONE_COVERED_NAME = "carta coperta";

export function zoneView(m: ZoneMatch, lastTurn: ZoneLogEntry[] = [], side: Side = ZONE_PLAYER): ZoneView {
  const g = m.g;
  const board = computeBoard(g);
  const leaders = zoneLeaders(g, board);
  const over = isZoneMatchOver(m);
  const me = g.s.sides[side];
  const other: Side = side === "a" ? "b" : "a";
  const foe = g.s.sides[other];
  const covered = (uid: number) => {
    if (over) return false;
    const u = g.s.units.find((x) => x.uid === uid);
    return !!u && isHiddenFrom(g, u, side);
  };
  const peeked = new Set(g.s.seen[side].flatMap((i) => (i.kind === "threat" ? [i.zone] : [])));
  const lines = lastTurn.map((line) => {
    if (line.uid === undefined || !covered(line.uid)) return line;
    const u = g.s.units.find((x) => x.uid === line.uid)!;
    return { ...line, text: line.text.split(u.name).join(ZONE_COVERED_NAME) };
  });
  return {
    turn: g.s.turn,
    turns: g.s.rules.turns,
    slots: g.s.rules.slots,
    charge: over ? 0 : me.charge,
    hand: me.hand.map((h) => ({
      hid: h.hid,
      code: h.card.code,
      presence: h.card.presence + h.bonus,
      costs: g.s.districts.map((_, z) => {
        const full = unitsIn(g, z, side).length >= g.s.rules.slots && !g.fx[h.card.code]?.enterFull;
        return over || full ? null : zonePlayCost(g, side, h.hid, z);
      }),
    })),
    deck: me.deck.length,
    discarded: me.discarded.map((c) => c.code),
    foe: { hand: foe.hand.length, deck: foe.deck.length, discarded: foe.discarded.map((c) => c.code) },
    districts: g.s.districts.map((d, z) => {
      const units = unitsIn(g, z).sort((x, y) => x.order - y.order);
      const hidden = units.filter((u) => covered(u.uid));
      const totals = { ...board.totals[z] };
      for (const u of hidden) totals[other] -= Math.max(0, board.presence.get(u.uid) ?? 0);
      return {
        threat: d.revealed || peeked.has(z) ? d.threat : null,
        peeked: !d.revealed && peeked.has(z),
        silenced: d.silenced,
        destroyed: !!d.destroyed,
        units: units.map((u) => {
          const face = !hidden.includes(u);
          return {
            uid: u.uid,
            side: u.side,
            code: face ? u.code : null,
            token: face && !u.code ? u.name : null,
            covered: !face,
            presence: face ? (board.presence.get(u.uid) ?? 0) : null,
            cost: face ? u.cost : null,
            silenced: face && u.silenced,
            turn: u.turn,
            canActivate: !over && canActivateZoneUnit(g, side, u),
            activateCost: face ? zoneActivationCost(g, u) : 0,
          };
        }),
        totals,
        covered: hidden.length,
        leader: hidden.length > 0 ? null : leaders[z],
      };
    }),
    lastTurn: lines,
    seen: g.s.seen[side],
    over,
    result: over ? zoneResult(g) : null,
  };
}
