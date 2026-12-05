// Modalità a zone (docs/ZONES.md), phase 1: a match against the bot as the server plays it. The
// server keeps only the setup, the seed and the player's plays of every turn; from them
// replayZoneMatch gives back the whole match (the bot's plays follow from the seed), so nothing the
// client sends decides an outcome. zoneView is what the player may see: their hand, the board, the
// threats already revealed, how many cards the bot holds.

import { mulberry32, shuffle, type Rng } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  computeBoard,
  createZoneGame,
  isZoneGameOver,
  resolveZoneTurn,
  startZoneTurn,
  unitsIn,
  validateZonePlays,
  zoneLeaders,
  zonePlayCost,
  zoneResult,
  type ZoneCard,
  type ZoneEffects,
  type ZoneGame,
  type ZoneLogEntry,
  type ZonePlay,
  type ZoneResult,
  type ZoneRules,
} from "./zones.ts";
import { chooseZoneBotPlays } from "./zones-ai.ts";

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
    effects,
    rng: mulberry32(seed >>> 0),
  });
  startZoneTurn(g);
  return { g, seed, played: 0 };
}

/**
 * Plays the turn under way: the player's plays (checked: throws on an illegal one), the bot's,
 * then the next turn starts unless the match is over. Returns the log lines of the turn played.
 */
export function playZoneTurn(m: ZoneMatch, plays: ZonePlay[]): ZoneLogEntry[] {
  const g = m.g;
  if (isZoneMatchOver(m)) throw new Error("The match is over");
  validateZonePlays(g, ZONE_PLAYER, plays);
  const bot = chooseZoneBotPlays(g, ZONE_BOT, botRng(m.seed, g.s.turn));
  const from = g.s.log.length;
  resolveZoneTurn(g, { [ZONE_PLAYER]: plays, [ZONE_BOT]: bot } as Record<Side, ZonePlay[]>);
  const lines = g.s.log.slice(from);
  m.played += 1;
  if (!isZoneGameOver(g)) startZoneTurn(g);
  return lines;
}

/** The whole match again from what the server keeps; also the log of the last turn played. */
export function replayZoneMatch(setup: ZoneMatchSetup, seed: number, turns: ZonePlay[][], effects: ZoneEffects): { match: ZoneMatch; lastTurn: ZoneLogEntry[] } {
  const match = startZoneMatch(setup, seed, effects);
  let lastTurn: ZoneLogEntry[] = [];
  for (const plays of turns) lastTurn = playZoneTurn(match, plays);
  return { match, lastTurn };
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
  /** The character's code; null for a token. */
  code: string | null;
  /** Tokens only: their name (Agente, Scheggia…). */
  token: string | null;
  presence: number;
  cost: number;
  silenced: boolean;
  /** The turn it arrived in (to light up the cards of the last turn). */
  turn: number;
};

export type ZoneViewHandCard = {
  hid: number;
  code: string;
  presence: number;
  /** What it costs in each district now; null: it cannot go there (closed, or no room left). */
  costs: (number | null)[];
};

export type ZoneViewDistrict = {
  /** null until revealed (turns 1-3). */
  threat: Threat | null;
  silenced: boolean;
  units: ZoneViewUnit[];
  totals: Record<Side, number>;
  leader: Side | null;
};

export type ZoneView = {
  turn: number;
  turns: number;
  slots: number;
  charge: number;
  hand: ZoneViewHandCard[];
  deck: number;
  foe: { hand: number; deck: number };
  districts: ZoneViewDistrict[];
  /** The log lines of the last turn played (card codes as names, «a:» the player, «b:» the bot). */
  lastTurn: ZoneLogEntry[];
  over: boolean;
  result: ZoneResult | null;
};

export function zoneView(m: ZoneMatch, lastTurn: ZoneLogEntry[] = [], side: Side = ZONE_PLAYER): ZoneView {
  const g = m.g;
  const board = computeBoard(g);
  const leaders = zoneLeaders(g, board);
  const over = isZoneMatchOver(m);
  const me = g.s.sides[side];
  const foe = g.s.sides[side === "a" ? "b" : "a"];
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
    foe: { hand: foe.hand.length, deck: foe.deck.length },
    districts: g.s.districts.map((d, z) => ({
      threat: d.revealed ? d.threat : null,
      silenced: d.silenced,
      units: unitsIn(g, z)
        .sort((x, y) => x.order - y.order)
        .map((u) => ({
          uid: u.uid,
          side: u.side,
          code: u.code,
          token: u.code ? null : u.name,
          presence: board.presence.get(u.uid) ?? 0,
          cost: u.cost,
          silenced: u.silenced,
          turn: u.turn,
        })),
      totals: board.totals[z],
      leader: leaders[z],
    })),
    lastTurn,
    over,
    result: over ? zoneResult(g) : null,
  };
}
