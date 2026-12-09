// Modalità a zone (docs/ZONES.md): how the computer reads a board and plays a turn, and the
// choices inside the effects ("choose a card": the engine picks the best for the card's owner,
// unless a person plays that side: then ZoneGame.decide asks them). Greedy: try every card in
// every district, keep the play that improves the board most, repeat while there is Carica.
// The computer reads the board as its side sees it: an opposing covered card counts as an
// average card, a threat it peeked counts as revealed, and the opposing cards it has seen in
// hand (ZoneState.seen) are the plays it expects from the opponent this turn.

import { otherSide } from "./match.ts";
import { mulberry32, type Rng } from "./rng.ts";
import type { Side } from "./types.ts";
import {
  canActivateZoneUnit,
  cloneZoneGame,
  computeBoard,
  effectOf,
  freeSlots,
  isHiddenFrom,
  resolveZoneTurn,
  unitsIn,
  zoneActivationCost,
  zonePlayCost,
  type ZoneGame,
  type ZoneOptionLabel,
  type ZonePlay,
  type ZoneUnit,
} from "./zones.ts";

/** What the computer reckons an opposing covered card is worth: about an average card. */
const COVERED_GUESS = 4;

/** The districts whose threat `side` has seen before it is revealed (peeked by its effects). */
function peekedZones(g: ZoneGame, side: Side): number[] {
  const zones = new Set<number>();
  for (const i of g.s.seen[side]) if (i.kind === "threat" && !g.s.districts[i.zone].revealed) zones.add(i.zone);
  return [...zones];
}

/**
 * How good the board is for `side`, as `side` sees it: each district by its margin, the
 * unrevealed ones a bit less unless `side` has peeked their threat (then they count as revealed:
 * it knows what they ask). An opposing card covered for `side` counts COVERED_GUESS, not its
 * real Presenza.
 */
export function boardScore(g: ZoneGame, side: Side): number {
  const other = otherSide(side);
  const peeked = peekedZones(g, side);
  for (const z of peeked) g.s.districts[z].revealed = true;
  let board;
  try {
    board = computeBoard(g);
  } finally {
    for (const z of peeked) g.s.districts[z].revealed = false;
  }
  const totals = board.totals.map((t) => ({ ...t }));
  if (g.s.units.some((u) => u.side === other && effectOf(g, u)?.hides)) {
    for (const u of g.s.units) {
      if (u.side !== other || !isHiddenFrom(g, u, side)) continue;
      totals[u.zone][other] += COVERED_GUESS - Math.max(0, board.presence.get(u.uid) ?? 0);
    }
  }
  let score = 0;
  let margin = 0;
  totals.forEach((t, zone) => {
    const m = t[side] - t[other];
    margin += m;
    const weight = g.s.districts[zone].revealed || peeked.includes(zone) ? 1 : 0.8;
    score += weight * Math.tanh(m / 4);
  });
  return score + 0.01 * margin;
}

/** The codes of the opposing cards `side` has seen in hand, or seen coming (drawn, on top of the deck). */
function seenOpposingCodes(g: ZoneGame, side: Side): Set<string> {
  const codes = new Set<string>();
  for (const i of g.s.seen[side]) {
    if (i.kind === "hand" || i.kind === "draw" || (i.kind === "deck" && !i.own)) for (const code of i.codes) codes.add(code);
  }
  return codes;
}

/**
 * The plays `side` expects from the opponent this turn: what the opponent would play with the
 * cards of its hand that `side` has seen (none seen: nothing expected).
 */
function expectedOpposingPlays(g: ZoneGame, side: Side, rng: Rng): ZonePlay[] {
  const seen = seenOpposingCodes(g, side);
  if (seen.size === 0) return [];
  const other = otherSide(side);
  const copy = cloneZoneGame(g, mulberry32(Math.floor(rng() * 1e9)));
  copy.s.sides[other].hand = copy.s.sides[other].hand.filter((h) => seen.has(h.card.code));
  if (copy.s.sides[other].hand.length === 0) return [];
  return chooseZoneBotPlays(copy, other, rng, false);
}

export function unitByUid(g: ZoneGame, uid: number): ZoneUnit | null {
  return g.s.units.find((u) => u.uid === uid) ?? null;
}

/**
 * The option that leaves the best board for `side`, tried on copies of the game; null when
 * none beats doing nothing (or `mustPick` is false and nothing helps). Options must name
 * units by uid: the copies hold other objects.
 */
export function bestOption<T>(g: ZoneGame, side: Side, options: T[], apply: (copy: ZoneGame, option: T) => void, mustPick = false): T | null {
  const decide = g.decide?.[side];
  if (decide) return decide(g, { side, options, mustPick, apply: apply as (copy: ZoneGame, option: unknown) => void }) as T | null;
  let best: T | null = null;
  let bestScore = mustPick ? -Infinity : boardScore(g, side) + 1e-9;
  for (const option of options) {
    const copy = cloneZoneGame(g, mulberry32(7));
    apply(copy, option);
    const score = boardScore(copy, side);
    if (score > bestScore) {
      bestScore = score;
      best = option;
    }
  }
  return best;
}

/** The district a unit of `side` does most good in (its own district included); null: stay. */
export function bestDistrictFor(g: ZoneGame, unit: ZoneUnit, move: (copy: ZoneGame, u: ZoneUnit, zone: number) => boolean): number | null {
  const zones = g.s.districts.map((_, z) => z).filter((z) => z !== unit.zone && freeSlots(g, z, unit.side) > 0);
  return bestOption(g, unit.side, zones, (copy, zone) => {
    const u = unitByUid(copy, unit.uid);
    if (u) move(copy, u, zone);
  });
}

/**
 * The computer's plays for a turn: greedy on copies of the game where the other side plays what
 * `side` expects of it (the cards it has seen in that hand; nothing when it has seen none).
 * `expect`: false for the opponent's plays guessed inside (no guess within a guess).
 */
export function chooseZoneBotPlays(g: ZoneGame, side: Side, rng: Rng = mulberry32(1), expect = true): ZonePlay[] {
  const chosen: ZonePlay[] = [];
  const other = otherSide(side);
  const theirs = expect ? expectedOpposingPlays(g, side, rng) : [];
  const evaluate = (plays: ZonePlay[]): number => {
    const seed = Math.floor(rng() * 1e9);
    // The expected opposing plays may not fit any more (a cost or room the bot's plays change): then without them.
    for (const opposing of theirs.length > 0 ? [theirs, []] : [[]]) {
      const copy = cloneZoneGame(g, mulberry32(seed));
      try {
        resolveZoneTurn(copy, { [side]: plays, [other]: opposing } as Record<Side, ZonePlay[]>);
      } catch {
        continue;
      }
      return boardScore(copy, side);
    }
    return -Infinity;
  };
  let current = evaluate(chosen);
  for (;;) {
    let spent = 0;
    for (const p of chosen) spent += zonePlayCost(g, side, p.hid, p.zone) ?? 0;
    const left = g.s.sides[side].charge - spent;
    let best: { play: ZonePlay; score: number; cost: number } | null = null;
    for (const entry of g.s.sides[side].hand) {
      if (chosen.some((p) => p.hid === entry.hid)) continue;
      for (let zone = 0; zone < g.s.districts.length; zone++) {
        const cost = zonePlayCost(g, side, entry.hid, zone);
        if (cost === null || cost > left) continue;
        const taken = unitsIn(g, zone, side).length + chosen.filter((p) => p.zone === zone).length;
        if (taken >= g.s.rules.slots && !g.fx[entry.card.code]?.enterFull) continue;
        const play = { hid: entry.hid, zone };
        const score = evaluate([...chosen, play]);
        if (!best || score > best.score + 1e-9 || (Math.abs(score - best.score) <= 1e-9 && cost > best.cost)) {
          best = { play, score, cost };
        }
      }
    }
    if (!best || best.score < current - 1e-9) break;
    chosen.push(best.play);
    current = best.score;
  }
  return chosen;
}

/**
 * The computer's activations for a turn («All'attivazione»): each card it may activate, if
 * activating it alone (no plays) leaves a better board than not. Greedy: it does not wait for a
 * better moment. `plays`: the plays it makes this turn, whose Carica the paid activations cannot use.
 */
export function chooseZoneBotActivations(g: ZoneGame, side: Side, plays: ZonePlay[] = []): number[] {
  let budget = g.s.sides[side].charge - plays.reduce((sum, p) => sum + (zonePlayCost(g, side, p.hid, p.zone) ?? 0), 0);
  const other = otherSide(side);
  const none = { [side]: [], [other]: [] } as unknown as Record<Side, ZonePlay[]>;
  const scoreWith = (uids: number[]): number => {
    const copy = cloneZoneGame(g, mulberry32(11));
    try {
      resolveZoneTurn(copy, none, { [side]: uids });
    } catch {
      return -Infinity;
    }
    return boardScore(copy, side);
  };
  const chosen: number[] = [];
  let current = scoreWith(chosen);
  for (const u of [...g.s.units].sort((x, y) => x.order - y.order)) {
    if (!canActivateZoneUnit(g, side, u) || zoneActivationCost(g, u) > budget) continue;
    const score = scoreWith([...chosen, u.uid]);
    if (score > current + 1e-9) {
      chosen.push(u.uid);
      budget -= zoneActivationCost(g, u);
      current = score;
    }
  }
  return chosen;
}

/** Whether a person makes `side`'s choices in this game. */
export function hasDecider(g: ZoneGame, side: Side): boolean {
  return !!g.decide?.[side];
}

/**
 * Asks the person playing `side` a choice the board cannot show (a card of a hand, the order of
 * a deck): `labels[i]` describes `options[i]`. Only call it when hasDecider is true; the bots
 * keep their own rule.
 */
export function askChoice<T>(g: ZoneGame, side: Side, options: T[], labels: ZoneOptionLabel[], mustPick = false): T | null {
  const decide = g.decide?.[side];
  if (!decide) throw new Error("No person decides for this side");
  return decide(g, { side, options, mustPick, labels }) as T | null;
}
