import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  changePresence,
  computeBoard,
  createZoneGame,
  eliminate,
  makeUnit,
  moveUnit,
  resolveZoneTurn,
  startZoneTurn,
  zonePlayCost,
  type ZoneCard,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZONE_EFFECTS_GAMMA } from "./zones-effects-gamma.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

function card(code: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "heroes"): ZoneCard {
  return { code, faction, rarityRank: 1, stats, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: { a: deck("A"), b: deck("B") }, families: FAMILIES, effects: ZONE_EFFECTS, rng: mulberry32(3) });
}

function place(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = makeUnit(g, side, zone, c);
  g.s.units.push(u);
  return u;
}

/** Places a card and runs its arrival effect, as a reveal would. */
function arrive(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = place(g, side, zone, c);
  ZONE_EFFECTS[c.code].arrive!(g, u);
  return u;
}

const presence = (g: ZoneGame, uid: number) => computeBoard(g).presence.get(uid);

const GAMMA = [
  [25, 40], [69, 73], [85, 88], [97, 100], [108, 110], [117, 119], [126, 128], [136, 138],
  [158, 170], [198, 206], [218, 222], [242, 250], [272, 280], [311, 327],
].flatMap(([from, to]) => Array.from({ length: to - from + 1 }, (_, i) => `P${String(from + i).padStart(3, "0")}`));

describe("zone effects (Gamma)", () => {
  it("has an effect for every Gamma card with a text", () => {
    expect(GAMMA).toHaveLength(103);
    const missing = GAMMA.filter((code) => ZONE_CARD_PROPOSALS[code]?.text && !(code in ZONE_EFFECTS_GAMMA));
    expect(missing).toEqual([]);
  });

  it("P025 takes +3 only when it arrives in turn 6", () => {
    const g = game();
    g.s.turn = 5;
    const early = arrive(g, "a", 0, card("P025", 4, 6));
    expect(early.bonus).toBe(0);
    g.s.turn = 6;
    const late = arrive(g, "a", 1, card("P025", 4, 6));
    expect(late.bonus).toBe(3);
  });

  it("P069 gives +4 under an Energia threat and -1 elsewhere", () => {
    const g = game();
    g.s.districts.forEach((d) => (d.revealed = true));
    const hit = place(g, "a", 2, card("P069", 2, 3));
    const miss = place(g, "a", 0, card("P069", 2, 3));
    expect(presence(g, hit.uid)).toBe(7);
    expect(presence(g, miss.uid)).toBe(2);
  });

  it("P034 weakens only the next opposing card played there", () => {
    const g = game();
    startZoneTurn(g);
    arrive(g, "a", 0, card("P034", 2, 3));
    const hand = g.s.sides.b.hand;
    hand[0] = { ...hand[0], card: card("X1", 0, 4) };
    hand[1] = { ...hand[1], card: card("X2", 0, 4) };
    resolveZoneTurn(g, { a: [], b: [{ hid: hand[0].hid, zone: 0 }, { hid: hand[1].hid, zone: 0 }] });
    const played = g.s.units.filter((u) => u.side === "b").map((u) => u.bonus);
    expect(played).toEqual([-1, 0]);
  });

  it("P071 eliminates one of its friends here at random and takes +3", () => {
    const g = game();
    const weak = place(g, "a", 1, card("w", 1, 1));
    const strong = place(g, "a", 1, card("s", 3, 6));
    const self = arrive(g, "a", 1, card("P071", 2, 3));
    expect([weak, strong].filter((u) => g.s.units.includes(u))).toHaveLength(1);
    expect(self.bonus).toBe(3);
  });

  it("P118 leaves the first time an opposing card arrives, only once", () => {
    const g = game();
    startZoneTurn(g);
    const self = place(g, "a", 0, card("P118", 4, 6));
    const hand = g.s.sides.b.hand;
    hand[0] = { ...hand[0], card: card("X1", 0, 2) };
    resolveZoneTurn(g, { a: [], b: [{ hid: hand[0].hid, zone: 0 }] });
    expect(self.zone).not.toBe(0);
    const at = self.zone;
    startZoneTurn(g);
    const h2 = g.s.sides.b.hand;
    h2[0] = { ...h2[0], card: card("X2", 0, 2) };
    resolveZoneTurn(g, { a: [], b: [{ hid: h2[0].hid, zone: at }] });
    expect(self.zone).toBe(at);
  });

  it("P119 grows by 1 a turn up to +3", () => {
    const g = game();
    const self = place(g, "a", 0, card("P119", 4, 6));
    for (let i = 0; i < 5; i++) {
      startZoneTurn(g);
      resolveZoneTurn(g, { a: [], b: [] });
    }
    expect(self.bonus).toBe(3);
  });

  it("P136 never loses more than 1 in all", () => {
    const g = game();
    const self = place(g, "a", 0, card("P136", 1, 2));
    changePresence(g, self, -3, null);
    expect(self.bonus).toBe(-1);
    changePresence(g, self, -2, null);
    expect(self.bonus).toBe(-1);
    changePresence(g, self, 2, null);
    expect(self.bonus).toBe(1);
  });

  it("P163 brings an eliminated card of yours back into its district", () => {
    const g = game();
    const old = place(g, "a", 2, card("old", 3, 7));
    eliminate(g, old, "b");
    arrive(g, "a", 0, card("P163", 1, 2));
    expect(g.s.units.some((u) => u.code === "old" && u.zone === 0)).toBe(true);
    expect(g.s.sides.a.eliminated).toHaveLength(0);
  });

  it("P168 gives +1 Carica next turn but closes its district to you", () => {
    const g = game();
    startZoneTurn(g);
    arrive(g, "a", 1, card("P168", 4, 6));
    resolveZoneTurn(g, { a: [], b: [] });
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(3);
    const hid = g.s.sides.a.hand[0].hid;
    expect(zonePlayCost(g, "a", hid, 1)).toBeNull();
    expect(zonePlayCost(g, "a", hid, 0)).not.toBeNull();
  });

  it("P203 grows only when the opponent eliminates one of your cards", () => {
    const g = game();
    const self = place(g, "a", 0, card("P203", 1, 2));
    const x = place(g, "a", 1, card("x", 1, 2));
    const y = place(g, "a", 2, card("y", 1, 2));
    eliminate(g, x, "a");
    expect(self.bonus).toBe(0);
    eliminate(g, y, "b");
    expect(self.bonus).toBe(2);
  });

  it("P221 counts as every family", () => {
    const g = game();
    const self = arrive(g, "a", 0, card("P221", 1, 2, { INT: 9 }));
    expect(self.allFamilies).toBe(true);
    expect(self.bonus).toBe(2);
    const p200 = place(g, "a", 0, card("P200", 4, 6, { COM: 9 }));
    expect(presence(g, p200.uid)).toBe(8);
  });

  it("P245 keeps the opponent from moving your other cards there", () => {
    const g = game();
    place(g, "a", 0, card("P245", 4, 6));
    const friend = place(g, "a", 0, card("f", 1, 2));
    expect(moveUnit(g, friend, 1, "b")).toBe(false);
    expect(moveUnit(g, friend, 1, "a")).toBe(true);
  });

  it("P272 takes +3 only while it is the strongest card there", () => {
    const g = game();
    const self = place(g, "a", 0, card("P272", 2, 3));
    const foe = place(g, "b", 0, card("f", 1, 2));
    expect(presence(g, self.uid)).toBe(6);
    changePresence(g, foe, 2, null);
    expect(presence(g, self.uid)).toBe(3);
  });

  it("P321 takes +3 while the district is tied without it", () => {
    const g = game();
    place(g, "a", 1, card("m", 1, 4));
    place(g, "b", 1, card("o", 1, 4));
    const self = place(g, "a", 1, card("P321", 4, 6));
    expect(presence(g, self.uid)).toBe(9);
  });

  it("P322 copies the written Presenza of an opposing card there, at random", () => {
    const g = game();
    place(g, "b", 0, card("o1", 1, 4));
    place(g, "b", 0, card("o2", 4, 9));
    const self = arrive(g, "a", 0, card("P322", 3, 5));
    expect([4, 9]).toContain(self.base);
  });

  it("P323 closes the district to both sides next turn only", () => {
    const g = game();
    startZoneTurn(g);
    arrive(g, "a", 2, card("P323", 3, 5));
    resolveZoneTurn(g, { a: [], b: [] });
    startZoneTurn(g);
    expect(zonePlayCost(g, "a", g.s.sides.a.hand[0].hid, 2)).toBeNull();
    expect(zonePlayCost(g, "b", g.s.sides.b.hand[0].hid, 2)).toBeNull();
    resolveZoneTurn(g, { a: [], b: [] });
    startZoneTurn(g);
    expect(zonePlayCost(g, "b", g.s.sides.b.hand[0].hid, 2)).not.toBeNull();
  });

  it("P327 pulls a cheap opposing card into its district", () => {
    const g = game();
    const cheap = place(g, "b", 1, card("c", 2, 5));
    const dear = place(g, "b", 2, card("d", 5, 9));
    arrive(g, "a", 0, card("P327", 3, 5));
    expect(cheap.zone).toBe(0);
    expect(dear.zone).toBe(2);
  });
});
