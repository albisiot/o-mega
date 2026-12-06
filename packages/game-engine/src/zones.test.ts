import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  addToken,
  changePresence,
  computeBoard,
  createZoneGame,
  eliminate,
  isZoneGameOver,
  makeUnit,
  moveUnit,
  resolveZoneTurn,
  startZoneTurn,
  validateZonePlays,
  zonePlayCost,
  zoneResult,
  type ZoneCard,
  type ZoneEffects,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { chooseZoneBotPlays } from "./zones-ai.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

function card(code: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "heroes", rarityRank = 1): ZoneCard {
  return { code, faction, rarityRank, stats, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(effects: ZoneEffects = {}, decks?: Record<Side, ZoneCard[]>): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: decks ?? { a: deck("A"), b: deck("B") }, families: FAMILIES, effects, rng: mulberry32(3) });
}

/** Puts a card straight on the board (tests only). */
function place(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = makeUnit(g, side, zone, c);
  g.s.units.push(u);
  return u;
}

describe("zone match flow", () => {
  it("deals 3 cards, then one per turn, and gives the turn number as Carica", () => {
    const g = game();
    expect(g.s.sides.a.hand).toHaveLength(3);
    startZoneTurn(g);
    expect(g.s.sides.a.hand).toHaveLength(4);
    expect(g.s.sides.a.charge).toBe(1);
    expect(g.s.districts.map((d) => d.revealed)).toEqual([true, false, false]);
  });

  it("refuses a play beyond the Carica or into a full district", () => {
    const g = game();
    startZoneTurn(g);
    const dear = g.s.sides.a.hand.find((h) => h.card.cost > 1)!;
    expect(() => validateZonePlays(g, "a", [{ hid: dear.hid, zone: 0 }])).toThrow("Carica");
    for (let i = 0; i < 4; i++) place(g, "a", 1, card(`X${i}`, 1, 1));
    const cheap = { ...g.s.sides.a.hand[0], card: card("C", 0, 1) };
    g.s.sides.a.hand[0] = cheap;
    expect(() => validateZonePlays(g, "a", [{ hid: cheap.hid, zone: 1 }])).toThrow("room");
  });

  it("adds affinity once the threat is revealed, at most 3", () => {
    const g = game();
    const u = place(g, "a", 2, card("M", 3, 5, { MAG: 9, PSI: 8, ENE: 10, FOR: 1 }));
    expect(computeBoard(g).presence.get(u.uid)).toBe(5);
    g.s.districts[2].revealed = true;
    expect(computeBoard(g).presence.get(u.uid)).toBe(8);
  });

  it("wins with two districts out of three, then on total", () => {
    const g = game();
    place(g, "a", 0, card("a0", 1, 5));
    place(g, "a", 1, card("a1", 1, 5));
    place(g, "b", 2, card("b2", 1, 20));
    expect(zoneResult(g).winner).toBe("a");
    const h = game();
    place(h, "a", 0, card("a0", 1, 5));
    place(h, "b", 1, card("b1", 1, 3));
    expect(zoneResult(h).winner).toBe("a");
  });

  it("plays six turns with the bots and always ends the same way from the same seed", () => {
    const play = () => {
      const pool = Object.entries(ZONE_CARD_PROPOSALS).filter(([, p]) => p.text).slice(0, 24);
      const mk = (from: number) => pool.slice(from, from + 12).map(([code, p]) => card(code, p.cost, p.presence, { FOR: 8, INT: 6, MAG: 9 }, "villains", 4));
      const g = createZoneGame({ rules: RULES, threats: THREATS, spareThreats: [threat("s", ["FOR", "MAG"])], decks: { a: mk(0), b: mk(12) }, families: FAMILIES, effects: ZONE_EFFECTS, rng: mulberry32(11) });
      while (!isZoneGameOver(g)) {
        startZoneTurn(g);
        resolveZoneTurn(g, { a: chooseZoneBotPlays(g, "a", mulberry32(g.s.turn)), b: chooseZoneBotPlays(g, "b", mulberry32(g.s.turn + 50)) });
      }
      return { result: zoneResult(g), units: g.s.units.length };
    };
    const first = play();
    expect(play()).toEqual(first);
    expect(first.units).toBeGreaterThan(0);
  });
});

describe("zone effects (Alfa and Omega)", () => {
  it("Galaverna caps the opposing cards in its district at 6", () => {
    const g = game(ZONE_EFFECTS);
    place(g, "a", 0, card("P342", 5, 8));
    const big = place(g, "b", 0, card("big", 6, 11));
    expect(computeBoard(g).presence.get(big.uid)).toBe(6);
  });

  it("Keelstone keeps your cards there from being eliminated", () => {
    const g = game(ZONE_EFFECTS);
    place(g, "a", 1, card("P055", 4, 7));
    const friend = place(g, "a", 1, card("f", 1, 2));
    expect(eliminate(g, friend, "b")).toBe(false);
  });

  it("Vetrix leaves two Schegge when eliminated", () => {
    const g = game(ZONE_EFFECTS);
    const v = place(g, "a", 1, card("P051", 6, 9));
    expect(eliminate(g, v, "b")).toBe(true);
    expect(g.s.units.filter((u) => u.name === "Scheggia")).toHaveLength(2);
  });

  it("Controluce turns a loss into a gain", () => {
    const g = game(ZONE_EFFECTS);
    const c = place(g, "a", 0, card("P351", 5, 9));
    changePresence(g, c, -3, null);
    expect(c.bonus).toBe(3);
  });

  it("Favilla comes back once with +2", () => {
    const g = game(ZONE_EFFECTS);
    const f = place(g, "a", 2, card("P349", 5, 8));
    eliminate(g, f, "b");
    const back = g.s.units.find((u) => u.code === "P349")!;
    expect(back.bonus).toBe(2);
    expect(eliminate(g, back, "b")).toBe(true);
    expect(g.s.units.some((u) => u.code === "P349")).toBe(false);
  });

  it("Mordacchia closes its district to the opponent", () => {
    const g = game(ZONE_EFFECTS);
    startZoneTurn(g);
    const m = place(g, "a", 0, card("P186", 6, 10));
    ZONE_EFFECTS.P186.arrive!(g, m);
    const hid = g.s.sides.b.hand[0].hid;
    expect(zonePlayCost(g, "b", hid, 0)).toBeNull();
    expect(zonePlayCost(g, "b", hid, 1)).not.toBeNull();
  });

  it("Antecessor stops every move in its district; tokens need room", () => {
    const g = game(ZONE_EFFECTS);
    place(g, "b", 0, card("P184", 6, 10));
    const u = place(g, "a", 0, card("x", 1, 2));
    expect(moveUnit(g, u, 1, "a")).toBe(false);
    for (let i = 0; i < 4; i++) addToken(g, "a", 2, "Agente", 2);
    expect(addToken(g, "a", 2, "Agente", 2)).toBeNull();
  });
});

describe("zone catalog", () => {
  const all = Object.entries(ZONE_CARD_PROPOSALS);

  it("gives every character an effect, with its text and its behaviour (the Delta too, since 6 December 2026)", () => {
    expect(all.length).toBeGreaterThanOrEqual(411);
    expect(all.filter(([code, p]) => !p.text || !p.when || !p.kind || !(code in ZONE_EFFECTS)).map(([code]) => code)).toEqual([]);
    expect(Object.keys(ZONE_EFFECTS).filter((code) => !(code in ZONE_CARD_PROPOSALS))).toEqual([]);
  });

  it("uses the mode's words, never Forza or Energia for its values", () => {
    for (const [, p] of all) expect(p.text).not.toMatch(/\d+ (Forza|Energia)|(Forza|Energia) \d/);
  });
});
