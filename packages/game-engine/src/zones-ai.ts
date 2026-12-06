// Modalità a zone (docs/ZONES.md): how the computer reads a board and plays a turn, and the
// choices inside the effects ("choose a card": the engine picks the best for the card's owner,
// unless a person plays that side: then ZoneGame.decide asks them). Greedy: try every card in
// every district, keep the play that improves the board most, repeat while there is Carica.

import { otherSide } from "./match.ts";
import { mulberry32, type Rng } from "./rng.ts";
import type { Side } from "./types.ts";
import {
  cloneZoneGame,
  computeBoard,
  freeSlots,
  resolveZoneTurn,
  unitsIn,
  zonePlayCost,
  type ZoneGame,
  type ZoneOptionLabel,
  type ZonePlay,
  type ZoneUnit,
} from "./zones.ts";

/** How good the board is for `side`: each district by its margin, the unrevealed ones a bit less. */
export function boardScore(g: ZoneGame, side: Side): number {
  const board = computeBoard(g);
  const other = otherSide(side);
  let score = 0;
  let margin = 0;
  board.totals.forEach((t, zone) => {
    const m = t[side] - t[other];
    margin += m;
    const weight = g.s.districts[zone].revealed ? 1 : 0.8;
    score += weight * Math.tanh(m / 4);
  });
  return score + 0.01 * margin;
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

/** The computer's plays for a turn: greedy on copies of the game where the other side plays nothing. */
export function chooseZoneBotPlays(g: ZoneGame, side: Side, rng: Rng = mulberry32(1)): ZonePlay[] {
  const chosen: ZonePlay[] = [];
  const other = otherSide(side);
  const evaluate = (plays: ZonePlay[]): number => {
    const copy = cloneZoneGame(g, mulberry32(Math.floor(rng() * 1e9)));
    try {
      resolveZoneTurn(copy, { [side]: plays, [other]: [] } as Record<Side, ZonePlay[]>);
    } catch {
      return -Infinity;
    }
    return boardScore(copy, side);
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
